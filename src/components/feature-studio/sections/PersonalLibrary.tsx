"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownWideNarrow, ArrowUpRight, BookOpen, Bookmark, Check, Download, FileDown, FolderPlus, ImagePlus, Link2, Plus, Search, Tag, Trash2, Upload, X } from "lucide-react";
import Link from "next/link";
import type { FeatureState } from "@/lib/feature-studio/types";
import { StudioButton, StudioEmpty, StudioPanel, StudioTag } from "../StudioUI";
import styles from "../FeatureStudio.module.css";

type ChecklistItem = { id: string; text: string; done: boolean };
type ReferenceItem = { id: string; title: string; href: string; source: string };
type Note = { id: string; title: string; body: string; folder: string; tags: string[]; checklist: ChecklistItem[]; sketch: string; references: ReferenceItem[]; createdAt: string; updatedAt: string };
type Notebook = { id: string; title: string; folder: string; tags: string[]; notes: Note[] };
type CourseResult = { id: string; title: string; slug: string; category: string; subject: string | null; description: string; lessonCount: number; questionCount: number };
const stamp = () => new Date().toISOString();
const uid = () => `n-${Math.random().toString(36).slice(2,9)}-${Date.now().toString(36).slice(-4)}`;
function tidyNotebooks(value: unknown): Notebook[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0,30).flatMap((raw) => {
    if (!raw || typeof raw !== "object") return [];
    const b = raw as Record<string, unknown>;
    if (typeof b.id !== "string" || typeof b.title !== "string") return [];
    const notes = Array.isArray(b.notes) ? b.notes.slice(0,150).flatMap((value) => {
      if (!value || typeof value !== "object") return [];
      const n = value as Record<string, unknown>;
      if (typeof n.id !== "string") return [];
      return [{ id: n.id, title: typeof n.title === "string" ? n.title.slice(0,120) : "Stránka", body: typeof n.body === "string" ? n.body.slice(0,45_000) : "", folder: typeof n.folder === "string" ? n.folder.slice(0,100) : "Obecné", tags: Array.isArray(n.tags) ? n.tags.filter((tag): tag is string => typeof tag === "string").slice(0,20) : [], checklist: Array.isArray(n.checklist) ? n.checklist.filter((item): item is ChecklistItem => !!item && typeof item === "object" && typeof (item as ChecklistItem).id === "string" && typeof (item as ChecklistItem).text === "string" && typeof (item as ChecklistItem).done === "boolean").slice(0,80) : [], sketch: typeof n.sketch === "string" && n.sketch.startsWith("data:image/") ? n.sketch.slice(0,50_000) : "", references: Array.isArray(n.references) ? n.references.filter((item): item is ReferenceItem => !!item && typeof item === "object" && typeof (item as ReferenceItem).title === "string" && typeof (item as ReferenceItem).href === "string").slice(0,30) : [], createdAt: typeof n.createdAt === "string" ? n.createdAt : stamp(), updatedAt: typeof n.updatedAt === "string" ? n.updatedAt : stamp() }];
    }) : [];
    return [{ id: b.id, title: b.title.slice(0,100), folder: typeof b.folder === "string" ? b.folder.slice(0,100) : "Obecné", tags: Array.isArray(b.tags) ? b.tags.filter((tag): tag is string => typeof tag === "string").slice(0,20) : [], notes }];
  });
}

function SketchCanvas({ value, onChange, onImage }: { value: string; onChange: (image: string) => void; onImage: (file: File) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const dirtyRef = useRef(false);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = "#fbf6e9"; ctx.fillRect(0,0,canvas.width,canvas.height);
    if (value.startsWith("data:image/")) {
      const image = new Image();
      image.onload = () => { ctx.drawImage(image,0,0,canvas.width,canvas.height); };
      image.src = value;
    }
    dirtyRef.current = false;
  }, [value]);
  const point = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * event.currentTarget.width / rect.width, y: (event.clientY - rect.top) * event.currentTarget.height / rect.height };
  };
  const down = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = event.currentTarget.getContext("2d"); if (!ctx) return;
    event.currentTarget.setPointerCapture(event.pointerId); drawingRef.current = true; dirtyRef.current = true;
    const p = point(event); ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineWidth = 3; ctx.lineCap = "square"; ctx.strokeStyle = "#30483f";
  };
  const move = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = event.currentTarget.getContext("2d"); if (!ctx) return;
    const p = point(event); ctx.lineTo(p.x,p.y); ctx.stroke();
  };
  const finish = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return; drawingRef.current = false;
    const canvas = event.currentTarget;
    if (dirtyRef.current) onChange(canvas.toDataURL("image/png"));
  };
  return <div className={styles.sketchBox}><div className={styles.sketchToolbar}><strong>Náčrt / obrázek</strong><label className={styles.smallUpload}><ImagePlus size={14} aria-hidden /> Přidat obrázek<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file) onImage(file); event.currentTarget.value = ""; }} /></label><button type="button" onClick={() => onChange("")}><Trash2 size={13} aria-hidden /> Smazat</button></div><canvas ref={canvasRef} width={560} height={170} className={styles.sketchCanvas} onPointerDown={down} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} aria-label="Kreslicí plocha, ovládatelná myší, dotykem nebo perem" /><small className={styles.smallText}>Kresli myší, dotykem nebo perem. Obrázek se zmenší před uložením.</small></div>;
}

function downscaleImage(file: File): Promise<string> {
  return new Promise((resolve,reject) => {
    if (file.size > 5_000_000) { reject(new Error("Soubor je větší než 5 MB.")); return; }
    const url = URL.createObjectURL(file); const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas"); const scale = Math.min(1, 560 / image.width, 220 / image.height); canvas.width = Math.max(1,Math.round(image.width*scale)); canvas.height = Math.max(1,Math.round(image.height*scale));
      const ctx = canvas.getContext("2d"); if (!ctx) { URL.revokeObjectURL(url); reject(new Error("Obrázek nelze zpracovat.")); return; }
      ctx.fillStyle = "#fff"; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.drawImage(image,0,0,canvas.width,canvas.height); URL.revokeObjectURL(url);
      let encoded=canvas.toDataURL("image/jpeg",.5);
      if(encoded.length>44_000){canvas.width=Math.max(1,Math.round(canvas.width*.72));canvas.height=Math.max(1,Math.round(canvas.height*.72));ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);encoded=canvas.toDataURL("image/jpeg",.42);}
      if(encoded.length>49_000){reject(new Error("Obrázek se nepodařilo zmenšit pod limit soukromého sešitu."));return;}
      resolve(encoded);
    };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Soubor není podporovaný obrázek.")); }; image.src = url;
  });
}

export function DigitalNotebook({ state, update, status, saveNow }: { state: FeatureState; update: (next: FeatureState | ((current: FeatureState) => FeatureState)) => void; status: string; saveNow: () => Promise<boolean> }) {
  const notebooks = tidyNotebooks(state.notebooks);
  const [activeNotebookId, setActiveNotebookId] = useState(typeof state.activeNotebookId === "string" ? state.activeNotebookId : notebooks[0]?.id ?? "");
  const [activeNoteId, setActiveNoteId] = useState(typeof state.activeNoteId === "string" ? state.activeNoteId : notebooks[0]?.notes[0]?.id ?? "");
  const [query, setQuery] = useState(typeof state.query === "string" ? state.query : "");
  const [newNotebook, setNewNotebook] = useState("");
  const [newFolder, setNewFolder] = useState("");
  const [newTag, setNewTag] = useState("");
  const [newChecklist, setNewChecklist] = useState("");
  const [referenceQuery, setReferenceQuery] = useState("");
  const [courseResults, setCourseResults] = useState<CourseResult[]>([]);
  const [referenceError, setReferenceError] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const folderNames = Array.isArray(state.folders) ? (state.folders as unknown[]).filter((item): item is string => typeof item === "string").slice(0,40) : ["Obecné"];
  const notebook = notebooks.find((item) => item.id === activeNotebookId) ?? notebooks[0];
  const note = notebook?.notes.find((item) => item.id === activeNoteId) ?? notebook?.notes[0];
  const filteredNotes = (notebook?.notes ?? []).filter((item) => `${item.title} ${item.body} ${item.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase()));

  function persist(nextNotebooks: Notebook[], other: Partial<FeatureState> = {}) {
    update((current) => ({ ...current, notebooks: nextNotebooks, activeNotebookId, activeNoteId, query, ...other }));
  }
  function updateCurrentNote(patch: Partial<Note>) {
    if (!notebook || !note) return;
    const nextNotebooks = notebooks.map((book) => book.id !== notebook.id ? book : { ...book, notes: book.notes.map((entry) => entry.id === note.id ? { ...entry, ...patch, updatedAt: stamp() } : entry) });
    persist(nextNotebooks);
  }
  function createNotebook() {
    const title = newNotebook.trim().slice(0,80); if (!title) return;
    const id = uid(); const newBook: Notebook = { id, title, folder: folderNames[0] ?? "Obecné", tags: [], notes: [{ id: uid(), title: "Nová stránka", body: "", folder: folderNames[0] ?? "Obecné", tags: [], checklist: [], sketch: "", references: [], createdAt: stamp(), updatedAt: stamp() }] };
    persist([...notebooks,newBook]); setActiveNotebookId(id); setActiveNoteId(newBook.notes[0].id); setNewNotebook("");
  }
  function createNote() {
    if (!notebook) return;
    const newNote: Note = { id: uid(), title: "Nová stránka", body: "", folder: notebook.folder || "Obecné", tags: [], checklist: [], sketch: "", references: [], createdAt: stamp(), updatedAt: stamp() };
    const next = notebooks.map((book) => book.id === notebook.id ? { ...book, notes: [...book.notes,newNote] } : book);
    persist(next); setActiveNoteId(newNote.id);
  }
  function addFolder() {
    const name = newFolder.trim().slice(0,60); if (!name || folderNames.includes(name)) return;
    update((current) => ({ ...current, folders: [...folderNames,name] })); setNewFolder("");
  }
  function insertMarkdown(kind: "bold" | "italic" | "math" | "table" | "check") {
    if (!note) return;
    const textarea = textareaRef.current;
    const body = note.body;
    if (kind === "table") { updateCurrentNote({ body: `${body}${body.endsWith("\n") || !body ? "" : "\n"}| Veličina | Hodnota | Jednotka |\n| --- | ---: | --- |\n|  |  |  |\n` }); return; }
    if (kind === "check") { updateCurrentNote({ body: `${body}${body.endsWith("\n") || !body ? "" : "\n"}- [ ] ` }); textarea?.focus(); return; }
    const start = textarea?.selectionStart ?? body.length; const end = textarea?.selectionEnd ?? body.length;
    const selected = body.slice(start,end) || (kind === "math" ? "a² + b² = c²" : "text");
    const prefix = kind === "bold" ? "**" : kind === "italic" ? "_" : "$";
    const next = body.slice(0,start) + prefix + selected + prefix + body.slice(end);
    updateCurrentNote({ body: next });
    requestAnimationFrame(() => textareaRef.current?.setSelectionRange(start+prefix.length,start+prefix.length+selected.length));
  }
  async function searchCourses() {
    if (referenceQuery.trim().length < 2) { setReferenceError("Zadej alespoň dva znaky."); return; }
    setReferenceError("");
    try { const response = await fetch(`/api/learning-studio/content?type=courses&q=${encodeURIComponent(referenceQuery.trim())}`,{cache:"no-store"}); const data = await response.json() as {results?: CourseResult[]}; if (!response.ok) throw new Error(); setCourseResults(data.results ?? []); }
    catch { setReferenceError("Kurzy nejsou momentálně dostupné."); }
  }
  function addReference(course: CourseResult) {
    if (!note || note.references.some((item) => item.id === course.id)) return;
    const href = `/${"cs"}/kurzy/${course.category}/${course.slug}`;
    updateCurrentNote({ references: [...note.references,{ id: course.id,title: course.title,href,source: "Kurz" }] });
  }
  async function uploadSketch(file: File) {
    try { updateCurrentNote({ sketch: await downscaleImage(file) }); }
    catch (error) { setReferenceError(error instanceof Error ? error.message : "Obrázek nelze přidat."); }
  }
  function exportNotebook() {
    const data = { version: 1, exportedAt: stamp(), notebooks };
    const blob = new Blob([JSON.stringify(data,null,2)],{type:"application/json"}); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href=url;anchor.download="muj-zapisnik.json";anchor.click();URL.revokeObjectURL(url);
  }
  async function importNotebook(file: File) {
    if (file.size > 700_000) { setReferenceError("Soubor je příliš velký (limit 700 kB)."); return; }
    try { const parsed = JSON.parse(await file.text()) as {notebooks?:unknown}; const imported = tidyNotebooks(parsed.notebooks); if (!imported.length) throw new Error(); persist([...notebooks,...imported].slice(0,30)); setReferenceError("Importováno. Změny se automaticky ukládají."); }
    catch { setReferenceError("Soubor nemá rozpoznatelný formát zápisníku."); }
  }

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => { if (["saving","offline"].includes(status)) { event.preventDefault(); event.returnValue = ""; } };
    window.addEventListener("beforeunload",onBeforeUnload); return () => window.removeEventListener("beforeunload",onBeforeUnload);
  },[status]);

  if (!notebooks.length || !notebook || !note) return <StudioPanel><StudioEmpty title="Zápisník není dostupný">Záznamy se nepodařilo ověřit.</StudioEmpty></StudioPanel>;

  return <div className={styles.pageGrid}>
    <StudioPanel className={styles.notebookToolbar}><div className={styles.panelHeader}><div><h2>Moje sešity</h2><p>Text se ukládá jako bezpečný Markdown-like zápis; HTML se nespouští.</p></div><StudioTag tone={status === "saved" ? "green" : "amber"}>{status === "saved" ? "Autosave aktivní" : "Pracovní kopie"}</StudioTag></div>
      <div className={styles.notebookActions}><label className={styles.searchBar}><Search size={16} aria-hidden /><input className={styles.input} placeholder="Hledat v sešitu" value={query} onChange={(event) => setQuery(event.target.value)} /></label><div className={styles.controlRow}><StudioButton variant="secondary" onClick={() => window.print()}><FileDown size={15} aria-hidden /> Export PDF / tisk</StudioButton><StudioButton variant="quiet" onClick={exportNotebook}><Download size={15} aria-hidden /> Export JSON</StudioButton><StudioButton variant="quiet" onClick={() => importRef.current?.click()}><Upload size={15} aria-hidden /> Import</StudioButton><input ref={importRef} hidden type="file" accept="application/json,.json" onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file) void importNotebook(file); event.currentTarget.value = ""; }} /></div></div>
    </StudioPanel>

    <div className={styles.notebookGrid}>
      <aside className={styles.notebookSidebar}>
        <StudioPanel><div className={styles.panelHeader}><div><h3>Sešity</h3></div><BookOpen size={16} aria-hidden /></div>
          <div className={styles.sidebarList}>{notebooks.map((book) => <button key={book.id} className={`${styles.sideButton} ${book.id === notebook.id ? styles.sideButtonActive : ""}`} onClick={() => { setActiveNotebookId(book.id); setActiveNoteId(book.notes[0]?.id ?? ""); }}>{book.title}<small>{book.notes.length} str.</small></button>)}</div>
          <div className={styles.inlineAdd}><input className={styles.input} value={newNotebook} onChange={(event) => setNewNotebook(event.target.value)} placeholder="Název nového sešitu" maxLength={80} /><StudioButton onClick={createNotebook} variant="primary" disabled={!newNotebook.trim()} aria-label="Vytvořit sešit"><Plus size={15} aria-hidden /></StudioButton></div>
          <hr className={styles.divider} /><div className={styles.panelHeader}><div><h3>Složky</h3></div><FolderPlus size={16} aria-hidden /></div>
          <div className={styles.sidebarList}>{folderNames.map((folder) => <button key={folder} className={`${styles.sideButton} ${notebook.folder === folder ? styles.sideButtonActive : ""}`} onClick={() => { const next=notebooks.map((book)=>book.id===notebook.id?{...book,folder}:book);persist(next); }}>{folder}</button>)}</div>
          <div className={styles.inlineAdd}><input className={styles.input} value={newFolder} onChange={(event) => setNewFolder(event.target.value)} placeholder="Nová složka" maxLength={60} /><StudioButton onClick={addFolder} variant="quiet" disabled={!newFolder.trim()} aria-label="Přidat složku"><Plus size={15} aria-hidden /></StudioButton></div>
        </StudioPanel>
        <StudioPanel><div className={styles.panelHeader}><div><h3>Stránky</h3></div><StudioButton variant="quiet" onClick={createNote} title="Nová stránka"><Plus size={15} aria-hidden /></StudioButton></div><div className={styles.sidebarList}>{filteredNotes.map((item) => <button key={item.id} className={`${styles.sideButton} ${item.id === note.id ? styles.sideButtonActive : ""}`} onClick={() => setActiveNoteId(item.id)}>{item.title || "Bez názvu"}<small>{item.tags.join(" · ")}</small></button>)}</div></StudioPanel>
      </aside>

      <div className={styles.notebookWorkspace}>
        <div className={styles.paperToolbar} role="toolbar" aria-label="Formátování zápisu"><button onClick={() => insertMarkdown("bold")} title="Tučně">B</button><button onClick={() => insertMarkdown("italic")} title="Kurzíva"><i>I</i></button><button onClick={() => insertMarkdown("math")} title="Matematická notace">x²</button><button onClick={() => insertMarkdown("table")} title="Vložit tabulku">▦ Tabulka</button><button onClick={() => insertMarkdown("check")} title="Vložit položku úkolu">☐ Úkol</button><span className={styles.paperToolbarSpacer} /><label className={styles.noteFolderSelect}>Složka<select value={note.folder} onChange={(event) => updateCurrentNote({folder:event.target.value})}>{folderNames.map((folder)=><option key={folder}>{folder}</option>)}</select></label></div>
        <article className={styles.notePaper}>
          <input className={styles.noteTitleInput} aria-label="Název stránky" value={note.title} maxLength={120} onChange={(event) => updateCurrentNote({title:event.target.value})} placeholder="Název stránky" />
          <div className={styles.noteMetadata}><span>Vytvořeno {new Date(note.createdAt).getTime() ? new Date(note.createdAt).toLocaleDateString("cs-CZ") : "nyní"}</span><span>Automatické ukládání</span></div>
          <div className={styles.noteTags}><div className={styles.noteTagList}>{note.tags.map((tag) => <button key={tag} onClick={() => updateCurrentNote({tags:note.tags.filter((item)=>item!==tag)})} className={styles.noteTag} title={`Odebrat štítek ${tag}`}><Tag size={11} aria-hidden /> {tag} <X size={11} aria-hidden /></button>)}</div><input className={styles.tagInput} value={newTag} onChange={(event)=>setNewTag(event.target.value)} placeholder="Přidat štítek" onKeyDown={(event)=>{if(event.key==="Enter"){event.preventDefault();const tag=newTag.trim().slice(0,30);if(tag&&!note.tags.includes(tag))updateCurrentNote({tags:[...note.tags,tag]});setNewTag("");}}}/></div>
          <textarea ref={textareaRef} className={styles.noteBody} value={note.body} onChange={(event)=>updateCurrentNote({body:event.target.value})} placeholder="Začni psát poznámku…\n\nPoužij **tučný text**, _kurzívu_, $matematický zápis$ nebo jednoduchý seznam." aria-label="Text poznámky" />
          <div className={styles.checklistSection}><div className={styles.panelHeader}><div><h3>Kontrolní seznam</h3></div><StudioTag tone="muted">{note.checklist.filter((item)=>item.done).length}/{note.checklist.length}</StudioTag></div><div className={styles.checklistItems}>{note.checklist.map((item)=><label key={item.id} className={styles.checklistItem}><input type="checkbox" checked={item.done} onChange={(event)=>updateCurrentNote({checklist:note.checklist.map((entry)=>entry.id===item.id?{...entry,done:event.target.checked}:entry)})}/><span className={item.done?styles.checklistDone:""}>{item.text}</span><button type="button" aria-label={`Smazat úkol ${item.text}`} onClick={()=>updateCurrentNote({checklist:note.checklist.filter((entry)=>entry.id!==item.id)})}><X size={13}/></button></label>)}</div><div className={styles.inlineAdd}><input className={styles.input} value={newChecklist} onChange={(event)=>setNewChecklist(event.target.value)} placeholder="Přidat úkol" maxLength={120} onKeyDown={(event)=>{if(event.key==="Enter"){event.preventDefault();if(newChecklist.trim()){updateCurrentNote({checklist:[...note.checklist,{id:uid(),text:newChecklist.trim(),done:false}]});setNewChecklist("");}}}}/><StudioButton variant="quiet" onClick={()=>{if(newChecklist.trim()){updateCurrentNote({checklist:[...note.checklist,{id:uid(),text:newChecklist.trim(),done:false}]});setNewChecklist("");}}} aria-label="Přidat úkol"><Plus size={15}/></StudioButton></div></div>
          <SketchCanvas value={note.sketch} onChange={(sketch)=>updateCurrentNote({sketch})} onImage={(file)=>void uploadSketch(file)} />
          <div className={styles.noteReferences}><div className={styles.panelHeader}><div><h3>Odkazy na učivo</h3><p>Vyhledávání čte pouze publikované kurzy.</p></div><Link2 size={16} aria-hidden /></div><div className={styles.inlineAdd}><input className={styles.input} value={referenceQuery} onChange={(event)=>setReferenceQuery(event.target.value)} placeholder="Hledat kurz" onKeyDown={(event)=>{if(event.key==="Enter"){event.preventDefault();void searchCourses();}}}/><StudioButton variant="secondary" onClick={()=>void searchCourses()}><Search size={14} aria-hidden /> Hledat</StudioButton></div>{referenceError&&<p className={styles.smallText} role="status">{referenceError}</p>}<div className={styles.referenceResults}>{courseResults.slice(0,5).map((course)=><div key={course.id} className={styles.referenceResult}><div><strong>{course.title}</strong><small>{course.subject??"Předmět neuveden"} · {course.lessonCount} lekcí</small></div><StudioButton variant="quiet" onClick={()=>addReference(course)} disabled={note.references.some((item)=>item.id===course.id)} aria-label={`Přidat odkaz na ${course.title}`}><Plus size={14}/></StudioButton></div>)}</div>{note.references.map((ref)=><a className={styles.noteReferenceLink} href={ref.href} key={ref.id}><BookOpen size={13} aria-hidden /> {ref.title}<ArrowUpRight size={13} aria-hidden /></a>)}</div>
        </article>
        <div className={styles.controlRow}><StudioButton variant="primary" onClick={()=>void saveNow()}><Check size={15} aria-hidden /> Uložit teď</StudioButton><StudioButton variant="danger" onClick={()=>{if(confirm("Opravdu smazat tuto stránku?")){persist(notebooks.map((book)=>book.id===notebook.id?{...book,notes:book.notes.filter((entry)=>entry.id!==note.id)}:book));setActiveNoteId(notebook.notes.find((item)=>item.id!==note.id)?.id??"");}}}><Trash2 size={15} aria-hidden /> Smazat stránku</StudioButton><span className={styles.smallText}>Obsah je soukromý a přístupný pouze vlastníkovi účtu.</span></div>
      </div>
    </div>
  </div>;
}

type ContentResult = { id: string; title: string; prompt?: string; description?: string; course?: string; courseUrl?: string; subject?: string | null; url?: string };
type BookmarkItem = { id: string; type: string; title: string; href: string; excerpt: string; folder: string; tags: string[]; note: string; favorite: boolean; createdAt: string };

export function LearningBookmarks({ state, update, locale }: { state: FeatureState; update: (next: FeatureState | ((current: FeatureState) => FeatureState)) => void; locale: string }) {
  const [query, setQuery] = useState(typeof state.query === "string" ? state.query : "");
  const [type, setType] = useState("courses");
  const [results, setResults] = useState<ContentResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [folderDraft, setFolderDraft] = useState("");
  const [tagDraft, setTagDraft] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const items = Array.isArray(state.items) ? (state.items as BookmarkItem[]).filter((item) => item && typeof item.id === "string") : [];
  const folders = Array.isArray(state.folders) ? (state.folders as unknown[]).filter((item): item is string => typeof item === "string") : ["Bez složky"];
  const filter = typeof state.filter === "string" ? state.filter : "all";
  const sort = typeof state.sort === "string" ? state.sort : "recent";
  const [now, setNow] = useState(0);
  useEffect(() => { const timer=window.setTimeout(()=>setNow(Date.now()),0);return()=>window.clearTimeout(timer); }, []);

  async function search() {
    if (query.trim().length < 2) { setError("Zadej alespoň dva znaky."); return; }
    setLoading(true); setError("");
    try {
      const response = await fetch(`/api/learning-studio/content?type=${type}&q=${encodeURIComponent(query.trim())}`,{cache:"no-store"});
      const data = await response.json() as {results?:ContentResult[];error?:string}; if(!response.ok) throw new Error(data.error??"search-failed"); setResults(data.results??[]);
    } catch { setError("Obsah se nepodařilo vyhledat. Zkus to později."); }
    finally { setLoading(false); }
  }
  function add(item: ContentResult) {
    const href = type === "questions" ? item.courseUrl ?? `/${locale}/kurzy` : type === "materials" ? item.url ?? `/${locale}/materialy` : `/${locale}/kurzy/${(item as ContentResult & {category?: string}).category??"zakladni"}/${(item as ContentResult & {slug?: string}).slug??""}`;
    const next: BookmarkItem = { id: uid(), type, title: item.title, href, excerpt: (item.prompt??item.description??item.course??"").slice(0,300), folder: folders[0]??"Bez složky", tags: [], note: "", favorite: false, createdAt: stamp() };
    update((current)=>({ ...current, items:[...(Array.isArray(current.items)?current.items as BookmarkItem[]:[]),next].slice(-500) }));
  }
  function addFormula(id: string, title: string) {
    const next: BookmarkItem = { id:`formula-${id}`,type:"formula",title,href:`/${locale}/vzorce#${id}`,excerpt:"Interaktivní vzorec","folder":folders[0]??"Bez složky",tags:[],note:"",favorite:false,createdAt:stamp() };
    if (!items.some((item)=>item.id===next.id)) update((current)=>({ ...current, items:[...(Array.isArray(current.items)?current.items as BookmarkItem[]:[]),next] }));
  }
  function updateItem(id: string, patch: Partial<BookmarkItem>) { update((current)=>({ ...current, items:(Array.isArray(current.items)?current.items as BookmarkItem[]:[]).map((item)=>item.id===id?{...item,...patch}:item) })); }
  function organizeSelected(folder: string) { if(!selected.length)return; update((current)=>({ ...current, items:(Array.isArray(current.items)?current.items as BookmarkItem[]:[]).map((item)=>selected.includes(item.id)?{...item,folder}:item) })); setSelected([]); }
  const visibleItems = items.filter((item)=>filter==="all"||(filter==="favorites"&&item.favorite)||(filter==="recent"&&now>0&&now-Date.parse(item.createdAt)<30*86400_000)).sort((a,b)=>sort==="title"?a.title.localeCompare(b.title,"cs"):b.createdAt.localeCompare(a.createdAt));

  return <div className={styles.pageGrid}>
    <StudioPanel><div className={styles.panelHeader}><div><h2>Najdi učivo k uložení</h2><p>Vyhledávání používá pouze existující a zveřejněný obsah. Otázky se ukládají bez správné odpovědi.</p></div><StudioTag tone="blue"><Bookmark size={13} aria-hidden /> Soukromá knihovna</StudioTag></div>
      <div className={styles.bookmarkSearch}><select className={styles.select} value={type} onChange={(event)=>{setType(event.target.value);setResults([]);}} aria-label="Typ obsahu"><option value="courses">Kurzy</option><option value="questions">Otázky</option><option value="materials">Učební materiály</option></select><label className={styles.searchBar}><Search size={16} aria-hidden /><input className={styles.input} value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Téma, pojem nebo část otázky" onKeyDown={(event)=>{if(event.key==="Enter"){event.preventDefault();void search();}}}/></label><StudioButton variant="primary" disabled={loading} onClick={()=>void search()}>{loading?"Hledám…":"Hledat"}</StudioButton></div>
      {error&&<p role="status" className={styles.smallText}>{error}</p>}
      <div className={styles.referenceResults}>{results.map((item)=><div key={item.id} className={styles.referenceResult}><div><strong>{item.title}</strong><small>{item.course??item.description??item.subject??"Publikovaný obsah"}</small></div><StudioButton variant="quiet" onClick={()=>add(item)} disabled={items.some((saved)=>saved.title===item.title&&saved.type===type)}><Plus size={15} aria-hidden /> Uložit</StudioButton></div>)}</div>
      <div className={styles.quickFormulaSave}><p className={styles.smallText}>Rychlé vzorce:</p>{[{id:"pythagoras",title:"Pythagorova věta"},{id:"ohm",title:"Ohmův zákon"},{id:"rychlost",title:"Průměrná rychlost"}].map((formula)=><button key={formula.id} onClick={()=>addFormula(formula.id,formula.title)} className={styles.quickFormula}>{formula.title} <Plus size={12}/></button>)}</div>
    </StudioPanel>

    <StudioPanel><div className={styles.panelHeader}><div><h2>Moje záložky</h2><p>{items.length} soukromě uložených položek · přístup má pouze tvůj účet.</p></div><StudioButton variant="secondary" onClick={()=>update((current)=>({...current,sort:sort==="recent"?"title":"recent"}))}><ArrowDownWideNarrow size={15} aria-hidden /> Řadit: {sort==="recent"?"nejnovější":"název"}</StudioButton></div>
      <div className={styles.bookmarkToolbar}><div className={styles.pillGroup}>{[{key:"all",title:"Vše"},{key:"favorites",title:"Oblíbené"},{key:"recent",title:"Nedávné"}].map((item)=><button key={item.key} className={`${styles.pillButton} ${filter===item.key?styles.pillActive:""}`} onClick={()=>update((current)=>({...current,filter:item.key}))}>{item.title}</button>)}</div><div className={styles.inlineAdd}><input className={styles.input} value={folderDraft} onChange={(event)=>setFolderDraft(event.target.value)} placeholder="Nová složka" maxLength={50}/><StudioButton variant="quiet" disabled={!folderDraft.trim()||folders.includes(folderDraft.trim())} onClick={()=>{const name=folderDraft.trim();update((current)=>({...current,folders:[...folders,name]}));setFolderDraft("");}}><Plus size={14} aria-hidden /> Složka</StudioButton></div></div>
      {selected.length>0&&<div className={styles.bulkBar}><span>{selected.length} vybráno</span><select className={styles.select} aria-label="Přesunout do složky" onChange={(event)=>organizeSelected(event.target.value)} value=""><option value="" disabled>Přesunout do…</option>{folders.map((folder)=><option key={folder}>{folder}</option>)}</select><StudioButton variant="quiet" onClick={()=>setSelected([])}><X size={14}/> Zrušit výběr</StudioButton></div>}
      {visibleItems.length===0?<StudioEmpty title="Knihovna je zatím prázdná">Vyhledej kurz nebo materiál nahoře a ulož ho do vlastní složky.</StudioEmpty>:<div className={styles.bookmarkList}>{visibleItems.map((item)=><article key={item.id} className={styles.bookmarkItem}><label className={styles.checkboxOnly}><input type="checkbox" checked={selected.includes(item.id)} onChange={(event)=>setSelected((current)=>event.target.checked?[...current,item.id]:current.filter((id)=>id!==item.id))} aria-label={`Vybrat ${item.title}`}/></label><div className={styles.bookmarkMain}><div className={styles.controlRow}><StudioTag tone={item.type==="questions"?"blue":"amber"}>{item.type}</StudioTag><select className={styles.folderSelect} aria-label={`Složka: ${item.title}`} value={item.folder} onChange={(event)=>updateItem(item.id,{folder:event.target.value})}>{folders.map((folder)=><option key={folder}>{folder}</option>)}</select></div><h3>{item.title}</h3>{item.excerpt&&<p>{item.excerpt}</p>}<textarea className={styles.annotationInput} aria-label={`Osobní poznámka k ${item.title}`} value={item.note} maxLength={500} placeholder="Moje poznámka…" onChange={(event)=>updateItem(item.id,{note:event.target.value})}/><div className={styles.bookmarkTags}>{item.tags.map((tag)=><button key={tag} onClick={()=>updateItem(item.id,{tags:item.tags.filter((value)=>value!==tag)})}>#{tag} ×</button>)}<input value={tagDraft} maxLength={25} placeholder="Štítek + Enter" onChange={(event)=>setTagDraft(event.target.value)} onKeyDown={(event)=>{if(event.key==="Enter"){event.preventDefault();const tag=tagDraft.trim();if(tag&&!item.tags.includes(tag))updateItem(item.id,{tags:[...item.tags,tag]});setTagDraft("");}}}/></div></div><div className={styles.bookmarkItemActions}><button className={styles.smallIconButton} aria-label={item.favorite?"Odebrat z oblíbených":"Přidat do oblíbených"} onClick={()=>updateItem(item.id,{favorite:!item.favorite})}>{item.favorite?"★":"☆"}</button><Link href={item.href} className={styles.bookmarkOpen} aria-label={`Otevřít ${item.title}`}><ArrowUpRight size={15} aria-hidden /></Link><button className={styles.smallIconButton} aria-label={`Smazat ${item.title}`} onClick={()=>update((current)=>({...current,items:(Array.isArray(current.items)?current.items as BookmarkItem[]:[]).filter((entry)=>entry.id!==item.id)}))}><Trash2 size={14} aria-hidden /></button></div></article>)}</div>}
    </StudioPanel>
  </div>;
}
