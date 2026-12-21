'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
} from 'react';
import { DEFAULT_STATE } from '@/data/books';
import type {
  Book,
  BookStatus,
  CabinetState,
  Lane,
  Note,
  NoteColor,
  NoteTag,
} from '@/types/cabinet';
import { BookEditorModal } from './BookEditorModal';
import { CommonplaceNotebook } from './CommonplaceNotebook';
import { DashboardStrip } from './DashboardStrip';
import { DiscoverBooksModal } from './DiscoverBooksModal';
import { ExcerptModal } from './ExcerptModal';
import { Header } from './Header';
import { ReadingShelf } from './ReadingShelf';

const STORAGE_KEY = 'the_cabinet_state_v1';
const STORAGE_EVENT = 'the-cabinet-storage-change';
const LEGACY_STARTER_IDS = new Set([
  'carmilla',
  'hill-house',
  'lolly-willowes',
  'bloody-chamber',
  'castle-living',
  'acim-meditations',
  'the-prophet',
]);

let cachedRaw: string | null = null;
let cachedState: CabinetState = DEFAULT_STATE;

function migrateBooks(savedBooks: Book[]): Book[] {
  const hasLegacyStarter = savedBooks.some((b) => LEGACY_STARTER_IDS.has(b.id));
  if (!hasLegacyStarter) return savedBooks;

  // Keep any user-added or AI-discovered books, and replace the legacy pre-2000 starter set with the 2000+ shelf
  const customBooks = savedBooks.filter(
    (b) => !LEGACY_STARTER_IDS.has(b.id) && b.id !== 'indelicacy'
  );
  return [...customBooks, ...DEFAULT_STATE.books];
}

function parseState(raw: string | null): CabinetState {
  if (!raw) return DEFAULT_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<CabinetState>;
    const books = Array.isArray(parsed.books)
      ? migrateBooks(parsed.books)
      : DEFAULT_STATE.books;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      statuses: parsed.statuses ?? DEFAULT_STATE.statuses,
      notes: Array.isArray(parsed.notes) ? parsed.notes : DEFAULT_STATE.notes,
      books,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function getClientSnapshot(): CabinetState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedState = parseState(raw);
  }
  return cachedState;
}

function getServerSnapshot(): CabinetState {
  return DEFAULT_STATE;
}

function subscribeStorage(onStoreChange: () => void): () => void {
  const handleChange = () => onStoreChange();
  window.addEventListener('storage', handleChange);
  window.addEventListener(STORAGE_EVENT, handleChange);
  return () => {
    window.removeEventListener('storage', handleChange);
    window.removeEventListener(STORAGE_EVENT, handleChange);
  };
}

function writeCabinetState(next: CabinetState) {
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedState = next;
    window.dispatchEvent(new Event(STORAGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function CabinetApp() {
  const state = useSyncExternalStore(
    subscribeStorage,
    getClientSnapshot,
    getServerSnapshot
  );

  const updateState = useCallback(
    (updater: (prev: CabinetState) => CabinetState) => {
      const current = getClientSnapshot();
      writeCabinetState(updater(current));
    },
    []
  );

  const [activeTab, setActiveTab] = useState<'shelf' | 'notebook'>('shelf');
  const [activeLane, setActiveLane] = useState<'all' | Lane>('all');
  const [activeNoteFilter, setActiveNoteFilter] = useState<'all' | NoteTag>(
    'all'
  );
  const [currentBook, setCurrentBook] = useState<Book | null>(null);
  const [bookEditorOpen, setBookEditorOpen] = useState(false);
  const [bookToEdit, setBookToEdit] = useState<Book | null>(null);
  const [discoverOpen, setDiscoverOpen] = useState(false);
  const [drawnQuoteId, setDrawnQuoteId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const drawnQuote: Note | null =
    (drawnQuoteId
      ? state.notes.find((n) => n.id === drawnQuoteId)
      : undefined) ??
    state.notes[0] ??
    null;

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setToastVisible(true);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastVisible(false);
    }, 2200);
  }, []);

  // Sync theme class on <body>
  useEffect(() => {
    document.body.classList.toggle('candlelight', state.theme === 'candlelight');
  }, [state.theme]);

  const handleToggleTheme = () => {
    updateState((prev) => ({
      ...prev,
      theme: prev.theme === 'candlelight' ? 'vellum' : 'candlelight',
    }));
  };

  const handleUpdateTarget = (val: string) => {
    const n = Math.max(1, Math.min(20, parseInt(val, 10) || 3));
    updateState((prev) => ({ ...prev, weeklyTarget: n }));
  };

  const handleSetStatus = (bookId: string, status: BookStatus) => {
    updateState((prev) => ({
      ...prev,
      statuses: { ...prev.statuses, [bookId]: status },
    }));
    showToast('Progress updated');
  };

  const handleMarkTasted = (book: Book) => {
    updateState((prev) => ({
      ...prev,
      statuses: { ...prev.statuses, [book.id]: 'tasted' },
    }));
    showToast(`Marked "${book.title}" as Tasted`);
  };

  const handleSaveBook = (bookData: Omit<Book, 'id'>, existingId?: string) => {
    if (existingId) {
      updateState((prev) => ({
        ...prev,
        books: prev.books.map((b) =>
          b.id === existingId ? { ...bookData, id: existingId } : b
        ),
      }));
      showToast(`Updated "${bookData.title}"`);
    } else {
      const newBook: Book = {
        ...bookData,
        id: `book-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      updateState((prev) => ({
        ...prev,
        books: [newBook, ...prev.books],
      }));
      showToast(`Added "${bookData.title}" to your shelf`);
    }
  };

  const handleDeleteBook = (bookId: string) => {
    updateState((prev) => {
      const nextStatuses = { ...prev.statuses };
      delete nextStatuses[bookId];
      return {
        ...prev,
        books: prev.books.filter((b) => b.id !== bookId),
        statuses: nextStatuses,
      };
    });
    showToast('Removed book from shelf');
  };

  const handleAddNote = (
    note: { text: string; source: string; tag: NoteTag; color: NoteColor },
    toast = 'Clipped to Commonplace Notebook'
  ) => {
    const newNote: Note = {
      id: `n-${Date.now()}`,
      ...note,
    };
    updateState((prev) => ({
      ...prev,
      notes: [newNote, ...prev.notes],
    }));
    showToast(toast);
  };

  const handleDeleteNote = (id: string) => {
    updateState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  };

  const handleDrawRandomQuote = () => {
    if (!state.notes.length) return;
    if (state.notes.length === 1) {
      setDrawnQuoteId(state.notes[0].id);
      return;
    }
    const candidates = state.notes.filter((n) => n.id !== drawnQuote?.id);
    const pool = candidates.length > 0 ? candidates : state.notes;
    setDrawnQuoteId(pool[Math.floor(Math.random() * pool.length)].id);
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'the-cabinet-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup downloaded');
  };

  const handleImportBackup = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(
          String(e.target?.result ?? '{}')
        ) as Partial<CabinetState>;
        const merged: CabinetState = {
          ...DEFAULT_STATE,
          ...parsed,
          statuses: parsed.statuses ?? DEFAULT_STATE.statuses,
          notes: Array.isArray(parsed.notes)
            ? parsed.notes
            : DEFAULT_STATE.notes,
          books: Array.isArray(parsed.books)
            ? parsed.books
            : DEFAULT_STATE.books,
        };
        writeCabinetState(merged);
        setDrawnQuoteId(merged.notes[0]?.id ?? null);
        showToast('Backup restored!');
      } catch {
        showToast('Could not read backup file');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const completedCount = Object.values(state.statuses).filter((s) =>
    ['tasted', 'finished', 'listening', 'reading'].includes(s)
  ).length;

  return (
    <>
      <Header
        theme={state.theme}
        onToggleTheme={handleToggleTheme}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
      />

      <main>
        <div className="ex-libris-banner">
          <p className="ex-libris-script">Pleasure Reading</p>
          <span className="ex-libris-sub">
            Ex Libris · A Commonplace Cabinet of Books, Walks &amp; Curiosities
          </span>
          <div className="botanical-divider" aria-hidden="true">
            <svg width="26" height="16" viewBox="0 0 26 16" fill="none">
              <path
                d="M13 14C13 9 10 4 4 3C5 8 8 11 13 11C18 11 21 8 22 3C16 4 13 9 13 14Z"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="13" cy="3.5" r="1.8" fill="currentColor" />
            </svg>
          </div>
        </div>

        <DashboardStrip
          completedCount={completedCount}
          weeklyTarget={state.weeklyTarget}
          onUpdateTarget={handleUpdateTarget}
          drawnQuote={drawnQuote}
          onDrawRandomQuote={handleDrawRandomQuote}
        />

        <div className="tabs" role="tablist" aria-label="Cabinet views">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'shelf'}
            className={`tab ${activeTab === 'shelf' ? 'active' : ''}`}
            onClick={() => setActiveTab('shelf')}
          >
            Reading Shelf ({state.books.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'notebook'}
            className={`tab ${activeTab === 'notebook' ? 'active' : ''}`}
            onClick={() => setActiveTab('notebook')}
          >
            Commonplace Notebook (<span>{state.notes.length}</span>)
          </button>
        </div>

        {activeTab === 'shelf' ? (
          <ReadingShelf
            books={state.books}
            activeLane={activeLane}
            onSelectLane={setActiveLane}
            statuses={state.statuses}
            onChangeStatus={handleSetStatus}
            onOpenExcerpt={setCurrentBook}
            onAddBookClick={() => {
              setBookToEdit(null);
              setBookEditorOpen(true);
            }}
            onEditBookClick={(book) => {
              setBookToEdit(book);
              setBookEditorOpen(true);
            }}
            onDiscoverClick={() => setDiscoverOpen(true)}
          />
        ) : (
          <CommonplaceNotebook
            notes={state.notes}
            activeFilter={activeNoteFilter}
            onSelectFilter={setActiveNoteFilter}
            onAddNote={(note) => handleAddNote(note)}
            onDeleteNote={handleDeleteNote}
          />
        )}
      </main>

      <ExcerptModal
        book={currentBook}
        onClose={() => setCurrentBook(null)}
        onMarkTasted={handleMarkTasted}
        onHighlightClip={(note) =>
          handleAddNote(note, 'Highlighted & clipped to Notebook!')
        }
        onShowToast={showToast}
      />

      <BookEditorModal
        key={bookToEdit?.id ?? (bookEditorOpen ? 'new-book' : 'closed')}
        isOpen={bookEditorOpen}
        bookToEdit={bookToEdit}
        onClose={() => {
          setBookEditorOpen(false);
          setBookToEdit(null);
        }}
        onSave={handleSaveBook}
        onDelete={handleDeleteBook}
      />

      <DiscoverBooksModal
        isOpen={discoverOpen}
        existingTitles={state.books.map((b) => b.title)}
        recentNotes={state.notes.slice(0, 5).map((n) => n.text)}
        onClose={() => setDiscoverOpen(false)}
        onAddBook={(book) => handleSaveBook(book)}
      />

      <div
        className={`toast ${toastVisible ? 'show' : ''}`}
        role="status"
        aria-live="polite"
      >
        {toastMessage}
      </div>
    </>
  );
}
