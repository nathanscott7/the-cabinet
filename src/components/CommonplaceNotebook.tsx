'use client';

import { useState, type FormEvent } from 'react';
import { NOTE_TAGS } from '@/data/books';
import type { Note, NoteColor, NoteTag } from '@/types/cabinet';

interface CommonplaceNotebookProps {
  notes: Note[];
  activeFilter: 'all' | NoteTag;
  onSelectFilter: (tag: 'all' | NoteTag) => void;
  onAddNote: (note: {
    text: string;
    source: string;
    tag: NoteTag;
    color: NoteColor;
  }) => void;
  onDeleteNote: (id: string) => void;
}

export function CommonplaceNotebook({
  notes,
  activeFilter,
  onSelectFilter,
  onAddNote,
  onDeleteNote,
}: CommonplaceNotebookProps) {
  const [quote, setQuote] = useState('');
  const [source, setSource] = useState('');
  const [tag, setTag] = useState<NoteTag>('Innocent Romance');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = quote.trim();
    if (!trimmed) return;

    const color: NoteColor =
      tag === 'Innocent Romance'
        ? 'rose'
        : tag === 'Uncanny Magic'
          ? 'sage'
          : 'brass';

    onAddNote({
      text: trimmed,
      source: source.trim() || 'Personal Thought',
      tag,
      color,
    });

    setQuote('');
    setSource('');
  };

  const filteredNotes =
    activeFilter === 'all'
      ? notes
      : notes.filter((n) => n.tag === activeFilter);

  return (
    <section id="view-notebook">
      <div className="panel" style={{ marginBottom: '1.5rem' }}>
        <div className="panel-title">Capture a Phrase or Walk Thought</div>
        <form className="notebook-form" onSubmit={handleSubmit}>
          <textarea
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            placeholder="Type or voice-dictate a favorite line from a book, audiobook walk, or a spark for your outline..."
          />
          <div className="notebook-form-row">
            <input
              type="text"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="Book / Source (optional)"
            />
            <select
              value={tag}
              onChange={(e) => setTag(e.target.value as NoteTag)}
              aria-label="Note category"
            >
              {NOTE_TAGS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <button type="submit" className="btn btn-brass">
              Clip to Cabinet
            </button>
          </div>
        </form>
      </div>

      <div className="filters" role="group" aria-label="Filter saved notes">
        <button
          type="button"
          className={`pill ${activeFilter === 'all' ? 'active' : ''}`}
          onClick={() => onSelectFilter('all')}
        >
          All Saved
        </button>
        {NOTE_TAGS.map((t) => (
          <button
            key={t}
            type="button"
            className={`pill ${activeFilter === t ? 'active' : ''}`}
            onClick={() => onSelectFilter(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <div>
        {filteredNotes.length === 0 ? (
          <p style={{ color: 'var(--ink-muted)', fontStyle: 'italic' }}>
            No saved phrases here yet. Highlight lines in an excerpt or clip a
            thought above.
          </p>
        ) : (
          filteredNotes.map((note) => (
            <div key={note.id} className={`note-card ${note.color || 'brass'}`}>
              <p className="note-text">“{note.text}”</p>
              <div className="note-meta">
                <span>
                  <strong>{note.source}</strong> · {note.tag}
                </span>
                <button
                  type="button"
                  className="btn"
                  style={{ padding: '0.2rem 0.55rem', fontSize: '0.7rem' }}
                  onClick={() => onDeleteNote(note.id)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
