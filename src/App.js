import { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'notes-manager-v1';

function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('All');
  const [selectedNote, setSelectedNote] = useState(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setNotes(JSON.parse(stored));
      } catch (error) {
        console.warn('Invalid localStorage data for notes', error);
      }
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  const normalizedSearch = search.trim().toLowerCase();

  const allTags = useMemo(() => {
    const tags = new Set(['All']);
    notes.forEach((note) => note.tags.forEach((tag) => tags.add(tag)));
    return Array.from(tags);
  }, [notes]);

  const filterNote = (note) => {
    if (activeTag !== 'All' && !note.tags.includes(activeTag)) {
      return false;
    }

    if (!normalizedSearch) {
      return true;
    }

    const haystack = `${note.title} ${note.description} ${note.tags.join(' ')}`.toLowerCase();
    return canSearchMatch(haystack, normalizedSearch);
  };

  const activeNotes = notes.filter((note) => !note.deleted && !note.archived && !note.trashed).filter(filterNote);
  const archivedNotes = notes.filter((note) => !note.deleted && note.archived && !note.trashed).filter(filterNote);
  const trashedNotes = notes.filter((note) => !note.deleted && note.trashed).filter(filterNote);

  const pinnedNotes = activeNotes.filter((note) => note.pinned);
  const regularNotes = activeNotes.filter((note) => !note.pinned);

  const createNote = (event) => {
    event.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const tags = tagInput
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);

    const nextNote = {
      id: Date.now(),
      title: title.trim(),
      description: description.trim(),
      tags,
      createdAt: new Date().toISOString(),
      pinned: false,
      archived: false,
      trashed: false,
    };

    setNotes((current) => [nextNote, ...current]);
    setTitle('');
    setDescription('');
    setTagInput('');
  };

  const updateNote = (id, updates) => {
    setNotes((current) => {
      if (updates.deleted) {
        return current.filter((note) => note.id !== id);
      }
      return current.map((note) => (note.id === id ? { ...note, ...updates } : note));
    });
  };

  const addTagToSearch = (tag) => setActiveTag(tag);

  const openNote = (note) => setSelectedNote(note);
  const closeModal = () => setSelectedNote(null);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 rounded-3xl bg-slate-900/80 p-6 shadow-xl shadow-slate-900/20 backdrop-blur">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Notes Manager</p>
              <h1 className="mt-2 text-3xl font-semibold text-white">Create, organize, and recover your notes</h1>
              <p className="mt-2 max-w-2xl text-slate-400">
                Save notes with tags, pin important ideas, archive what’s done, and restore items from trash.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-800 p-4">
                <p className="text-sm text-slate-400">Active Notes</p>
                <p className="mt-2 text-3xl font-semibold text-white">{activeNotes.length}</p>
              </div>
              <div className="rounded-2xl bg-slate-800 p-4">
                <p className="text-sm text-slate-400">Archived + Trash</p>
                <p className="mt-2 text-3xl font-semibold text-white">{archivedNotes.length + trashedNotes.length}</p>
              </div>
            </div>
          </div>
        </header>

        <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <form onSubmit={createNote} className="rounded-3xl bg-slate-900/90 p-6 shadow-xl shadow-slate-900/20">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-slate-300">Title</label>
                  <input
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="Note title"
                    className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-slate-300">Tags</label>
                  <input
                    value={tagInput}
                    onChange={(event) => setTagInput(event.target.value)}
                    placeholder="Comma-separated tags: work, idea"
                    className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-slate-300">Description</label>
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows="4"
                  placeholder="Write your note here"
                  className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-4 text-slate-100 outline-none transition focus:border-cyan-400"
                />
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-400">Add new notes to keep track of your ideas and tasks.</p>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-2xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                >
                  Save note
                </button>
              </div>
            </form>

            <div className="rounded-3xl bg-slate-900/90 p-6 shadow-xl shadow-slate-900/20">
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white">Search and tags</h2>
                  <p className="text-sm text-slate-400">Filter notes by keyword or tag in any section.</p>
                </div>
                <div className="w-full sm:w-80">
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search title, description, or tags"
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => addTagToSearch(tag)}
                    className={`rounded-full border px-4 py-2 text-sm transition ${activeTag === tag ? 'border-cyan-400 bg-cyan-500 text-slate-950' : 'border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white'}`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <Section title="Pinned Notes" notes={pinnedNotes} openNote={openNote} updateNote={updateNote} section="active" />
              <Section title="All Notes" notes={regularNotes} openNote={openNote} updateNote={updateNote} section="active" />
            </div>
          </div>

          <aside className="space-y-6">
            <SummaryCard title="Archive" description="Saved notes you want to keep without cluttering your main list." count={archivedNotes.length} />
            <SummaryCard title="Trash" description="Deleted notes can be restored or removed permanently." count={trashedNotes.length} />
            <ArchivePanel notes={archivedNotes} openNote={openNote} updateNote={updateNote} />
            <TrashPanel notes={trashedNotes} openNote={openNote} updateNote={updateNote} />
          </aside>
        </section>
      </div>

      {selectedNote && <NoteModal note={selectedNote} onClose={closeModal} />}
    </div>
  );
}

function canSearchMatch(source, query) {
  return source.includes(query);
}

function SummaryCard({ title, description, count }) {
  return (
    <div className="rounded-3xl bg-slate-900/90 p-6 shadow-xl shadow-slate-900/20">
      <p className="text-sm uppercase tracking-[0.25em] text-slate-400">{title}</p>
      <p className="mt-3 text-4xl font-semibold text-white">{count}</p>
      <p className="mt-3 text-sm text-slate-400">{description}</p>
    </div>
  );
}

function Section({ title, notes, openNote, updateNote, section }) {
  return (
    <div className="rounded-3xl bg-slate-900/90 p-6 shadow-xl shadow-slate-900/20">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <span className="rounded-full bg-slate-800 px-3 py-1 text-sm text-slate-300">{notes.length}</span>
      </div>
      {notes.length === 0 ? (
        <p className="text-sm text-slate-400">No notes found for this section.</p>
      ) : (
        <div className="space-y-4">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} openNote={openNote} updateNote={updateNote} section={section} />
          ))}
        </div>
      )}
    </div>
  );
}

function NoteCard({ note, openNote, updateNote, section }) {
  const togglePinned = () => updateNote(note.id, { pinned: !note.pinned });
  const archive = () => updateNote(note.id, { archived: true, pinned: false });
  const trash = () => updateNote(note.id, { trashed: true, archived: false, pinned: false });
  const restore = () => updateNote(note.id, { trashed: false, archived: false });
  const unarchive = () => updateNote(note.id, { archived: false });
  const deletePermanent = () => updateNote(note.id, { deleted: true });

  return (
    <article className="rounded-3xl border border-slate-800 bg-slate-950/95 p-5 shadow-sm shadow-slate-950/10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {note.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-cyan-300">
                {tag}
              </span>
            ))}
          </div>
          <button type="button" onClick={() => openNote(note)} className="mt-3 text-left">
            <h3 className="text-xl font-semibold text-white hover:text-cyan-300">{note.title}</h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400 line-clamp-2">{note.description}</p>
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!note.archived && !note.trashed && (
            <button
              type="button"
              onClick={togglePinned}
              className={`rounded-2xl px-4 py-2 text-sm font-medium transition ${note.pinned ? 'bg-cyan-500 text-slate-950' : 'border border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white'}`}
            >
              {note.pinned ? 'Unpin' : 'Pin'}
            </button>
          )}
          {section === 'active' && !note.archived && !note.trashed && (
            <>
              <button type="button" onClick={archive} className="rounded-2xl border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-cyan-400 hover:text-cyan-300">
                Archive
              </button>
              <button type="button" onClick={trash} className="rounded-2xl border border-rose-500/60 px-4 py-2 text-sm text-rose-300 transition hover:border-rose-400 hover:text-rose-200">
                Trash
              </button>
            </>
          )}
          {note.archived && (
            <>
              <button type="button" onClick={unarchive} className="rounded-2xl border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-cyan-400 hover:text-cyan-300">
                Restore
              </button>
              <button type="button" onClick={trash} className="rounded-2xl border border-rose-500/60 px-4 py-2 text-sm text-rose-300 transition hover:border-rose-400 hover:text-rose-200">
                Trash
              </button>
            </>
          )}
          {note.trashed && (
            <>
              <button type="button" onClick={restore} className="rounded-2xl border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-cyan-400 hover:text-cyan-300">
                Restore
              </button>
              <button type="button" onClick={deletePermanent} className="rounded-2xl border border-rose-500/60 px-4 py-2 text-sm text-rose-300 transition hover:border-rose-400 hover:text-rose-200">
                Delete
              </button>
            </>
          )}
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
        <span>{new Date(note.createdAt).toLocaleString()}</span>
        {note.pinned && <span className="rounded-full bg-cyan-500/15 px-3 py-1 text-cyan-300">Pinned</span>}
        {note.archived && <span className="rounded-full bg-indigo-500/15 px-3 py-1 text-indigo-300">Archived</span>}
        {note.trashed && <span className="rounded-full bg-rose-500/15 px-3 py-1 text-rose-300">Trashed</span>}
      </div>
    </article>
  );
}

function ArchivePanel({ notes, openNote, updateNote }) {
  return (
    <div className="rounded-3xl bg-slate-900/90 p-6 shadow-xl shadow-slate-900/20">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Archive</h2>
          <p className="text-sm text-slate-400">Browse archived notes and decide what to restore or move to trash.</p>
        </div>
        <span className="rounded-full bg-slate-800 px-3 py-1 text-sm text-slate-300">{notes.length}</span>
      </div>
      {notes.length === 0 ? (
        <p className="text-sm text-slate-500">No archived notes.</p>
      ) : (
        <div className="space-y-4">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} openNote={openNote} updateNote={updateNote} section="archive" />
          ))}
        </div>
      )}
    </div>
  );
}

function TrashPanel({ notes, openNote, updateNote }) {
  return (
    <div className="rounded-3xl bg-slate-900/90 p-6 shadow-xl shadow-slate-900/20">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Trash</h2>
          <p className="text-sm text-slate-400">Recover deleted notes or permanently remove them.</p>
        </div>
        <span className="rounded-full bg-slate-800 px-3 py-1 text-sm text-slate-300">{notes.length}</span>
      </div>
      {notes.length === 0 ? (
        <p className="text-sm text-slate-500">Trash is empty.</p>
      ) : (
        <div className="space-y-4">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} openNote={openNote} updateNote={updateNote} section="trash" />
          ))}
        </div>
      )}
    </div>
  );
}

function NoteModal({ note, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
      <div className="w-full max-w-3xl overflow-hidden rounded-3xl bg-slate-900 shadow-2xl shadow-black/40">
        <div className="flex items-start justify-between border-b border-slate-800 px-6 py-5">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-cyan-400">Note detail</p>
            <h3 className="mt-2 text-2xl font-semibold text-white">{note.title}</h3>
          </div>
          <button onClick={onClose} className="rounded-2xl bg-slate-800 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-700">
            Close
          </button>
        </div>
        <div className="space-y-6 px-6 py-6">
          <div className="space-y-3 rounded-3xl bg-slate-950/80 p-6">
            <div className="flex flex-wrap gap-2">
              {note.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs uppercase tracking-[0.2em] text-cyan-300">
                  {tag}
                </span>
              ))}
            </div>
            <p className="text-sm leading-7 text-slate-300">{note.description}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-slate-950/80 p-5">
              <h4 className="text-sm uppercase tracking-[0.24em] text-slate-400">Created</h4>
              <p className="mt-2 text-sm text-slate-200">{new Date(note.createdAt).toLocaleString()}</p>
            </div>
            <div className="rounded-3xl bg-slate-950/80 p-5">
              <h4 className="text-sm uppercase tracking-[0.24em] text-slate-400">Status</h4>
              <p className="mt-2 text-sm text-slate-200">
                {note.trashed ? 'Trashed' : note.archived ? 'Archived' : note.pinned ? 'Pinned' : 'Active'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
