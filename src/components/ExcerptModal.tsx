'use client';

import { useEffect, useRef } from 'react';
import type { Book, NoteColor, NoteTag } from '@/types/cabinet';

interface ExcerptModalProps {
  book: Book | null;
  onClose: () => void;
  onMarkTasted: (book: Book) => void;
  onHighlightClip: (note: {
    text: string;
    source: string;
    tag: NoteTag;
    color: NoteColor;
  }) => void;
  onShowToast: (msg: string) => void;
}

export function ExcerptModal({
  book,
  onClose,
  onMarkTasted,
  onHighlightClip,
  onShowToast,
}: ExcerptModalProps) {
  const excerptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!book) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [book, onClose]);

  if (!book) return null;

  const handleHighlight = (color: NoteColor) => {
    const sel = window.getSelection();
    const text = sel ? sel.toString().trim() : '';
    if (!text) {
      onShowToast('Select a phrase in the excerpt first');
      return;
    }

    if (sel && sel.rangeCount > 0 && excerptRef.current) {
      const range = sel.getRangeAt(0);
      if (excerptRef.current.contains(range.commonAncestorContainer)) {
        try {
          const mark = document.createElement('mark');
          mark.className = `hl-${color}`;
          range.surroundContents(mark);
          sel.removeAllRanges();
        } catch {
          // Fallback if selection crosses existing highlight nodes
        }
      }
    }

    const tag: NoteTag =
      color === 'rose'
        ? 'Innocent Romance'
        : color === 'sage'
          ? 'Uncanny Magic'
          : 'Period Voice';

    onHighlightClip({
      text,
      source: `${book.title} — ${book.author}`,
      tag,
      color,
    });
  };

  const handleCopyGeminiPrompt = async () => {
    const prompt = `Give me a short, atmospheric 2-minute excerpt or style study of "${book.title}" by ${book.author} focusing on haunting tone, innocent heart, and period atmosphere.`;
    try {
      await navigator.clipboard?.writeText(prompt);
      onShowToast('Prompt copied—paste it to Gemini anytime!');
    } catch {
      onShowToast('Could not access clipboard');
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <button
          type="button"
          className="modal-close"
          aria-label="Close excerpt reader"
          onClick={onClose}
        >
          &times;
        </button>

        <div className="lane-tag">{book.lane}</div>
        <h2
          className="book-title"
          id="modalTitle"
          style={{ fontSize: '2rem', margin: '0.2rem 0' }}
        >
          {book.title}
        </h2>
        <div className="book-author" style={{ marginBottom: '1rem' }}>
          {book.author}
        </div>

        <div className="hl-toolbar">
          <span>
            <strong>Highlight &amp; Clip:</strong> Select any text below, then
            tap:
          </span>
          <button
            type="button"
            className="swatch-btn swatch-brass"
            onClick={() => handleHighlight('brass')}
          >
            Canary Brass
          </button>
          <button
            type="button"
            className="swatch-btn swatch-rose"
            onClick={() => handleHighlight('rose')}
          >
            Lisbon Apricot
          </button>
          <button
            type="button"
            className="swatch-btn swatch-sage"
            onClick={() => handleHighlight('sage')}
          >
            Verdigris Teal
          </button>
        </div>

        <div key={book.id} ref={excerptRef} className="excerpt-body">
          {book.excerpt}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.6rem',
          }}
        >
          <button
            type="button"
            className="btn btn-brass"
            onClick={() => onMarkTasted(book)}
          >
            Mark as Tasted (Counts toward goal)
          </button>
          <button
            type="button"
            className="btn"
            onClick={handleCopyGeminiPrompt}
          >
            Ask Gemini for Another Excerpt
          </button>
        </div>
      </div>
    </div>
  );
}
