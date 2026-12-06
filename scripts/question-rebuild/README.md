# Reconstructing the canonical course question bank

This is a non-destructive editorial pipeline. Existing course sources and deployed
questions are not automatically modified by installing it. A draft is NOT an
independent semantic review; a structural pass does NOT certify correctness.

## Commands (Node 22)

From the repository root:

    node --test scripts/question-rebuild/core.test.cjs
    node scripts/question-rebuild.cjs inventory --work=.question-rebuild
    node scripts/question-rebuild.cjs next --subject=CESTINA --batch=150
    node scripts/question-rebuild.cjs report

The inventory mirrors prisma/build-courses-sql.cjs ordering: sorted base files,
base course questions, sorted supplemental files, unchanged local array order.
IDs are q_<slug>_<index>. Each record includes its source path, local index,
full tuple, SHA-256, course/grade metadata and deterministic flags. Generated
records are not assumed correct. Every unreviewed record remains pending,
including records with no flags. Database-only records are not automatically
canonical and are never deleted or rewritten.

The seed-proposals.json file contains draft replacements authored against exact
source tuples at the recorded Git blob. They cover all fifteen subjects and
several more items in the reading course. The original arrays have not been
reordered or modified. A proposal is attached to a batch only if its source
locator and original or replacement content still match.

## Review and checkpoint protocol

Export the next batch; author the whole tuple, not just the prompt. Each record
must preserve the learning context, include four same-category options with one
correct answer, a teaching explanation, a grade/difficulty rationale and an
objective. For factual or time-sensitive material, record authoritative sources;
for math, independently derive the result and explain why each option is wrong.
For language, check all grammatical alternatives in context. Review each
option as if its key were unknown. The author and reviewer must be different
actual people or independent review passes, not two invented names. The tool
validates the evidence record but cannot establish reviewer identity or factual
truth from text alone.

Save a JSON array or JSONL containing records with the following fields:

    id, originalHash, before, after, status, defects, author, reviewer,
    reviewReason, objective, curriculumReason, difficultyReason,
    optionTruth, optionReasons, evidence

before is the original five-element source tuple; originalHash comes from the
exported inventory. after is the full reconstructed five-element tuple. For an
unchanged approved record use the same tuple. status is approved, rejected, or
needs_review. defects are codes from core.cjs. optionTruth is
[true,false,false,false] in canonical source order (not displayed order).
optionReasons is a four-element array of independently reasoned explanations.
evidence is an array of nonempty source references or worked reasoning.

    node scripts/question-rebuild.cjs accept --file=reviewed.json
    node scripts/question-rebuild.cjs report
    node scripts/question-rebuild.cjs next --batch=150

The default next command skips rejected and needs_review records so unresolved items do not starve the remaining inventory. Use next --retry for up to three recorded review attempts; escalate unresolved records rather than silently accepting them.

Reviews are append-only checkpoint events; the latest review for each ID is
used. Write commands use a workspace writer lock. If a process crashes and
leaves a lock, verify no writer is running before manually removing it.
Keep the workspace backed up, and do not commit private production inventory,
database credentials, or backup files.

Review batches independently and keep processing until the gate passes:

    node scripts/question-rebuild.cjs gate

The gate writes review-status.jsonl as a searchable per-ID checkpoint report. The gate fails while any record remains pending, rejected, stale, unresolved,
or while seed locators conflict. It does not claim that heuristic flags or
self-reported review evidence prove pedagogical accuracy. Semantic near
duplicates beyond the implemented term/answer heuristic require editorial review.

## Source replacement

The old quota-based generator's write mode is intentionally blocked to prevent
legacy regeneration from silently changing positional IDs. Its dry-run output
is diagnostic only, not approved educational content. Use explicit authored
and independently reviewed tuples instead.

    node scripts/question-rebuild.cjs apply-source
    node scripts/question-rebuild.cjs apply-source --write --backup=../question-source-backup

Dry run locates only unique static tuple literals or q(...) calls; dynamic
expressions and ambiguous matches fail closed. A write creates a separate
backup and reloads the full inventory, requiring every ID, count and unrelated
row hash to remain unchanged; it restores original files on validation failure.
It never appends or deletes questions. Inspect the diff before committing
materialized sources: the existing import workflow runs on content pushes and
has legacy placeholder-purge behavior. Do not use that workflow as the
migration mechanism for this project until its deletion behavior is separately
reviewed. A content edit alone does not update existing database IDs because
the current SQL builder uses ON CONFLICT DO NOTHING.

## Database reconciliation and explicit migration

Run in a trusted environment with the existing pg dependency and a verified
DATABASE_URL. Never put a connection string into the repo or an argument.

    node scripts/question-rebuild.cjs db-plan
    node scripts/question-rebuild.cjs apply-db --file=.question-rebuild/db-plan.json --target=<reported-fingerprint> --backup=../question-db-backup.json --write

db-plan uses a read-only repeatable-read transaction; it compares canonical
source IDs and database rows, enumerates database-only and missing IDs, records
drift, and plans only independently approved changes matching the exact original
database content, options, course mapping, position and other fields. Verify
the target fingerprint and review the plan before applying. Any approved-record
conflict blocks the plan. Rows already in the desired state are skipped.

apply-db revalidates the approved review and database target, acquires the same
transaction advisory lock as the legacy importer, locks affected rows, checks
hashes, and creates a durable exclusive backup before updating any rows. Only
prompt, options, correctIndex, explanation and difficulty can change. IDs,
course/level mapping, hints, answers, creation time and unrelated tables are
preserved. Returned database rows must match expected hashes. No delete, truncate,
upsert, historical snapshot mutation or automatic production import is used.
A successful commit prints actual changed/skipped counts.

    node scripts/question-rebuild.cjs rollback-db --file=../question-db-backup.json --target=<reported-fingerprint> --write

Rollback reverses only exact after-images, skips rows already in original state,
and fails if another writer changed an affected row. Test the complete process
on a staging clone before using production. An external database snapshot is
still recommended.

## Scope and known limitations

Canonical course sources are covered by the inventory. Other question systems
and user-authored or historical snapshots are outside the write scope. The
read-only DB inventory does not assume database-only rows are safe to delete.
No model/API key, teacher review, deployment, or production connection is
required to create inventory or export batches. Independent reviewers must
supply actual decisions; the pipeline never fabricates them. The deterministic
arithmetic checker intentionally covers a restricted binary arithmetic grammar,
not all mathematics, science, or language. Grade validation beyond source
mapping is editorial. The draft set is a starting point, not the finished bank.


## Full-bank automated semantic processing

The committed SQL snapshot at c95d7bb contains **194,600 questions across 810 courses and all 15 subjects**. See sql-snapshot-audit.json. That count is not an authoritative live database count. Use the actual source inventory and db-plan before migration.

bulk.cjs processes every eligible canonical source record, including unflagged rows, using two distinct independently configured models. The author produces a complete educational replacement; the reviewer receives shuffled options but neither the author answer key nor its explanation. The final explanation and option truth values come from the separate reviewer response. Output IDs, source hashes, exact four-option semantics, deterministic arithmetic, duplicate prompts, and separate API response IDs are checked before accepting review events. AI review is not human certification.

No network request is made by prepare. The OpenAI Batch API is used only after explicit --confirm-cost. Configure a project spending budget before submission. The scripts do not provide an API key, claim it is installed, or assume a model ID; choose two available models that support strict Structured Outputs on /v1/responses. Model submissions send canonical public question data, not users or production records.

    export QUESTION_AUTHOR_MODEL=YOUR_AVAILABLE_AUTHOR_MODEL
    export QUESTION_REVIEW_MODEL=YOUR_AVAILABLE_REVIEW_MODEL
    # Configure OPENAI_API_KEY securely in your environment.
    node scripts/question-rebuild/bulk.cjs prepare --limit=5000
    node scripts/question-rebuild/bulk.cjs submit --confirm-cost
    node scripts/question-rebuild/bulk.cjs collect
    node scripts/question-rebuild/bulk.cjs review
    node scripts/question-rebuild/bulk.cjs submit --confirm-cost
    node scripts/question-rebuild/bulk.cjs collect
    node scripts/question-rebuild/bulk.cjs finalize

collect is non-blocking: if the remote batch is not terminal, it prints its current status and does not advance. Each successful phase is durably stored in .question-rebuild/bulk-active.json and the corresponding immutable wave directory. Partial/expired/failed requests stay unresolved; a fresh wave retries eligible failures, with a maximum of three recorded bulk attempts. Externally dependent or ambiguous material needs expert review. bulk-blocked.json lists exhausted or stale items rather than silently accepting them.

For a persistent trusted VM, invoke advance periodically with the same workspace and explicitly approved cost settings. Each invocation performs at most one stage. It never schedules itself, creates background tasks on installation, or submits paid requests without --confirm-cost.

    node scripts/question-rebuild/bulk.cjs status
    node scripts/question-rebuild/bulk.cjs advance --limit=5000 --confirm-cost

If network failure occurs during remote batch creation, the phase is *_creating. Check the provider's batch list, then use submit --confirm-cost --adopt-batch=<actual-id> to recover the matching input file and wave. Do not resubmit blindly. Keep the workspace persistent, backed up and private.

Once all waves finish, use the existing report/gate and source/database application commands. Bulk completion does not deploy content. The old source arrays are never reordered. Current facts requiring external sources, subjective interpretations and unresolved multiple-choice alternatives require real evidence and manual review; the tool must not manufacture a passing status. Existing materialization can only uniquely locate static literal rows or q(...) calls; dynamic source records require a separately reviewed canonical overlay or source refactor. Production database apply remains explicit and transactional.

Targeted tests:

    node --test scripts/question-rebuild/core.test.cjs scripts/question-rebuild/bulk.test.cjs

API contract: https://developers.openai.com/api/docs/guides/batch and https://developers.openai.com/api/docs/guides/structured-outputs

## Complete queue execution and dynamic source records

For an explicitly budget-approved persistent run, `run-all` advances through all eligible waves, including retries, without manual per-phase commands. Configure the API project's actual spend ceiling first. The command requires explicit maximum waves and runtime; it returns exit code 2 while any canonical record remains unapproved, and persists the current wave before exiting.

    node scripts/question-rebuild/bulk.cjs run-all --limit=5000 --max-waves=100 --max-hours=720 --confirm-cost

For dynamic CJS modules that cannot be uniquely edited by the literal AST materializer, use the alternative static materializer. It snapshots the evaluated plain JSON exports, replaces only approved tuples at their exact source-local indices, then reloads and compares every canonical ID, hash, and evaluated module export. This deliberately replaces the generator implementation and comments in touched content modules with static data; the original code is backed up. Do not use it on non-plain exports.

    node scripts/question-rebuild.cjs apply-source-static
    node scripts/question-rebuild.cjs apply-source-static --write --backup=../question-source-backup

The seed proposals now contain 222 drafts: all 90 rows of the generated reading course set, all 90 rows of the generated fraction course set, and 42 other source-bound proposals. The fraction additions have exact rational distractor checks, not independent review approval. No production rows were changed by preparing these drafts.
