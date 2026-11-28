CREATE TABLE "DailyQuizResult" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "date" TEXT NOT NULL,
  "score" INTEGER NOT NULL,
  "points" INTEGER NOT NULL,
  "difficulty" INTEGER NOT NULL,
  "seconds" INTEGER NOT NULL
);
CREATE UNIQUE INDEX "DailyQuizResult_userId_date_key" ON "DailyQuizResult"("userId", "date");
CREATE INDEX "DailyQuizResult_date_points_score_seconds_userId_idx"
  ON "DailyQuizResult"("date", "points" DESC, "score" DESC, "seconds", "userId");

-- Preserve completed legacy states before switching reads to the indexed table.
WITH legacy AS (
  SELECT s.*, (SELECT count(*)::integer FROM jsonb_array_elements(
    CASE WHEN jsonb_typeof(data->'answers') = 'array' THEN data->'answers' ELSE '[]'::jsonb END
  ) a WHERE a->'correct' = 'true'::jsonb) AS score
  FROM "IdleState" s WHERE game = 'dailyquiz'
    AND data->>'date' ~ '^\d{4}-\d{2}-\d{2}$'
    AND jsonb_typeof(data->'answers') = 'array'
    AND jsonb_typeof(data->'finishedAt') = 'number'
    AND (data->>'finishedAt')::numeric > 0
)
INSERT INTO "DailyQuizResult" ("id", "userId", "date", "score", "points", "difficulty", "seconds")
SELECT 'legacy-' || id, "userId", data->>'date', score,
  CASE WHEN jsonb_typeof(data->'gainedPoints') = 'number' AND (data->>'gainedPoints')::numeric > 0
    THEN LEAST((data->>'gainedPoints')::numeric, 2147483647)::integer ELSE score END,
  CASE WHEN jsonb_typeof(data->'difficulty') = 'number'
    THEN LEAST(5, GREATEST(1, round((data->>'difficulty')::numeric)))::integer ELSE 3 END,
  CASE WHEN jsonb_typeof(data->'startedAt') = 'number' AND (data->>'startedAt')::numeric > 0
    THEN LEAST(2147483647, GREATEST(1, round(((data->>'finishedAt')::numeric - (data->>'startedAt')::numeric) / 1000)))::integer ELSE 0 END
FROM legacy;
