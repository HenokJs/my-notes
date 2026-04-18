"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type WorkspaceName = "General Workspace" | "Project Alpha";

type Note = {
  id: string;
  title: string;
  body: string;
  workspace: WorkspaceName;
  collaborators: string[];
  updatedAt: string;
};

const workspaces: WorkspaceName[] = ["General Workspace", "Project Alpha"];

const collaboratorPalette: Record<string, string> = {
  JD: "bg-[#17242f] text-white",
  AS: "bg-[#ffe8d9] text-[#8e3d17]",
  MK: "bg-[#dcecff] text-[#2a5278]",
};

const starterNotes: Note[] = [
  {
    id: "note-1",
    title: "Launch Checklist",
    body: "Finalize beta invite list, lock analytics events, and publish onboarding FAQ before noon.",
    workspace: "General Workspace",
    collaborators: ["JD", "AS", "MK"],
    updatedAt: "2026-04-18T09:45:00.000Z",
  },
  {
    id: "note-2",
    title: "Sprint Retro Highlights",
    body: "Wins: faster release reviews and cleaner PR templates. Improve handoff notes and clarify ticket ownership.",
    workspace: "General Workspace",
    collaborators: ["AS", "MK"],
    updatedAt: "2026-04-17T18:10:00.000Z",
  },
  {
    id: "note-3",
    title: "Project Alpha Moodboard",
    body: "Tone direction: warm neutrals, editorial typography, and tactile card surfaces with subtle motion.",
    workspace: "Project Alpha",
    collaborators: ["JD", "MK"],
    updatedAt: "2026-04-18T08:12:00.000Z",
  },
];

function wordCount(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function formatUpdatedAt(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function Home() {
  const [notes, setNotes] = useState<Note[]>(starterNotes);
  const [activeWorkspace, setActiveWorkspace] =
    useState<WorkspaceName>("General Workspace");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeNoteId, setActiveNoteId] = useState(starterNotes[0].id);
  const [saveState, setSaveState] = useState<"saving" | "saved">("saved");
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  const workspaceNotes = useMemo(
    () => notes.filter((note) => note.workspace === activeWorkspace),
    [notes, activeWorkspace],
  );

  const visibleNotes = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    if (!normalized) {
      return workspaceNotes;
    }

    return workspaceNotes.filter((note) =>
      `${note.title} ${note.body}`.toLowerCase().includes(normalized),
    );
  }, [workspaceNotes, searchTerm]);

  useEffect(() => {
    if (!visibleNotes.length) {
      return;
    }

    const stillVisible = visibleNotes.some((note) => note.id === activeNoteId);
    if (!stillVisible) {
      setActiveNoteId(visibleNotes[0].id);
    }
  }, [activeNoteId, visibleNotes]);

  const activeNote =
    visibleNotes.find((note) => note.id === activeNoteId) ??
    visibleNotes[0] ??
    null;

  const queueSavedState = () => {
    setSaveState("saving");

    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = window.setTimeout(() => {
      setSaveState("saved");
    }, 620);
  };

  const handleTitleChange = (value: string) => {
    if (!activeNote) {
      return;
    }

    setNotes((previous) =>
      previous.map((note) =>
        note.id === activeNote.id
          ? {
              ...note,
              title: value,
              updatedAt: new Date().toISOString(),
            }
          : note,
      ),
    );

    queueSavedState();
  };

  const handleBodyChange = (value: string) => {
    if (!activeNote) {
      return;
    }

    setNotes((previous) =>
      previous.map((note) =>
        note.id === activeNote.id
          ? {
              ...note,
              body: value,
              updatedAt: new Date().toISOString(),
            }
          : note,
      ),
    );

    queueSavedState();
  };

  const handleCreateNote = () => {
    const timestamp = new Date().toISOString();
    const nextNote: Note = {
      id: crypto.randomUUID(),
      title: "Untitled note",
      body: "",
      workspace: activeWorkspace,
      collaborators: ["JD", "AS"],
      updatedAt: timestamp,
    };

    setNotes((previous) => [nextNote, ...previous]);
    setSearchTerm("");
    setActiveNoteId(nextNote.id);
    setSaveState("saved");
  };

  const activeWordCount = activeNote ? wordCount(activeNote.body) : 0;
  const characterCount = activeNote?.body.length ?? 0;
  const readingTime = Math.max(1, Math.ceil(activeWordCount / 180));
  const activeCollaborators =
    activeNote?.collaborators.length && activeNote.collaborators.length > 0
      ? activeNote.collaborators
      : ["JD"];

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="app-shell mx-auto grid max-w-7xl gap-4 rounded-[28px] border border-line/70 bg-panel/80 p-4 shadow-[0_14px_80px_-42px_rgba(18,36,50,0.45)] backdrop-blur lg:grid-cols-[320px_1fr] lg:p-6">
        <aside className="rounded-2xl border border-line/80 bg-white/70 p-4 sm:p-5">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
                Real-time Notes
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
                Studio Board
              </h1>
            </div>
            <span className="rounded-full bg-accent-soft px-3 py-1 font-mono text-[11px] text-accent">
              {workspaceNotes.length} notes
            </span>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {workspaces.map((workspace) => {
              const isActive = workspace === activeWorkspace;
              return (
                <button
                  key={workspace}
                  type="button"
                  onClick={() => setActiveWorkspace(workspace)}
                  className={`rounded-xl border px-3 py-2 text-left text-sm transition-all ${
                    isActive
                      ? "border-ink bg-ink text-white shadow-[0_12px_26px_-18px_rgba(0,0,0,0.8)]"
                      : "border-line bg-white/85 text-ink hover:border-ink/40"
                  }`}
                >
                  {workspace}
                </button>
              );
            })}
          </div>

          <label className="mt-4 block text-[11px] uppercase tracking-[0.18em] text-muted">
            Find a note
          </label>
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search title or text"
            className="mt-2 w-full rounded-xl border border-line bg-white/90 px-3 py-2 text-sm outline-none placeholder:text-muted/45 focus:border-accent/60"
          />

          <button
            type="button"
            onClick={handleCreateNote}
            className="mt-4 w-full rounded-xl border border-accent bg-accent px-3 py-2 text-sm font-medium text-white transition hover:translate-y-[-1px] hover:brightness-105"
          >
            + New note
          </button>

          <div className="mt-4 max-h-[46vh] space-y-2 overflow-y-auto pr-1">
            {visibleNotes.map((note) => {
              const selected = note.id === activeNote?.id;
              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => setActiveNoteId(note.id)}
                  className={`w-full rounded-xl border px-3 py-3 text-left transition-all ${
                    selected
                      ? "border-ink bg-white shadow-[0_12px_30px_-20px_rgba(17,32,45,0.55)]"
                      : "border-line bg-canvas/35 hover:border-ink/35 hover:bg-white"
                  }`}
                >
                  <p className="truncate text-sm font-semibold text-ink">
                    {note.title || "Untitled note"}
                  </p>
                  <p className="mt-1 truncate text-xs text-muted">
                    {note.body || "Start typing to add your first ideas..."}
                  </p>
                  <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-muted">
                    <span>{formatUpdatedAt(note.updatedAt)}</span>
                    <span>{wordCount(note.body)} words</span>
                  </div>
                </button>
              );
            })}

            {!visibleNotes.length && (
              <div className="rounded-xl border border-dashed border-line bg-canvas/40 p-3 text-sm text-muted">
                No notes match this filter.
              </div>
            )}
          </div>
        </aside>

        <section className="flex min-h-[60vh] flex-col rounded-2xl border border-line/80 bg-white/88 p-4 sm:p-5 lg:min-h-[78vh]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
                Editing in {activeWorkspace}
              </p>
              <p className="text-sm text-muted">
                Your local draft autosaves as you type.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {activeCollaborators.map((collaboratorId) => (
                  <span
                    key={collaboratorId}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-[11px] font-semibold ${
                      collaboratorPalette[collaboratorId] ??
                      "bg-sky-soft text-ink"
                    }`}
                  >
                    {collaboratorId}
                  </span>
                ))}
              </div>

              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 font-mono text-xs text-muted">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    saveState === "saving"
                      ? "bg-amber-500"
                      : "bg-accent live-dot"
                  }`}
                />
                {saveState === "saving" ? "Saving..." : "Saved"}
              </span>
            </div>
          </div>

          {activeNote ? (
            <>
              <input
                type="text"
                value={activeNote.title}
                onChange={(event) => handleTitleChange(event.target.value)}
                placeholder="Untitled note"
                className="w-full border-b border-line/80 bg-transparent pb-3 text-3xl font-semibold tracking-tight text-ink outline-none placeholder:text-muted/40 sm:text-4xl"
              />

              <textarea
                value={activeNote.body}
                onChange={(event) => handleBodyChange(event.target.value)}
                placeholder="Capture ideas, meeting points, or quick drafts..."
                className="mt-5 min-h-[40vh] w-full flex-1 resize-none rounded-xl border border-line/70 bg-panel/65 p-4 text-[16px] leading-relaxed text-ink outline-none placeholder:text-muted/45 focus:border-accent/60 sm:min-h-[48vh]"
              />
            </>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-line bg-canvas/35 p-8 text-center text-muted">
              Create a note in this workspace to get started.
            </div>
          )}

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-line bg-canvas/40 p-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                Words
              </p>
              <p className="mt-1 text-xl font-semibold text-ink">
                {activeWordCount}
              </p>
            </div>

            <div className="rounded-xl border border-line bg-canvas/40 p-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                Characters
              </p>
              <p className="mt-1 text-xl font-semibold text-ink">
                {characterCount}
              </p>
            </div>

            <div className="rounded-xl border border-line bg-canvas/40 p-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                Read time
              </p>
              <p className="mt-1 text-xl font-semibold text-ink">
                {readingTime} min
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
