'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { LANES } from '@/data/books';
import type { Book, Lane } from '@/types/cabinet';

interface BookEditorModalProps {
  isOpen: boolean;
  bookToEdit: Book | null;
  onClose: () => void;
  onSave: (book: Omit<Book, 'id'>, existingId?: string) => void;
  onDelete?: (bookId: string) => void;
}

export function BookEditorModal({
  isOpen,
  bookToEdit,
  onClose,
  onSave,
  onDelete,
}: BookEditorModalProps) {
  const [title, setTitle] = useState(bookToEdit?.title ?? '');
  const [author, setAuthor] = useState(bookToEdit?.author ?? '');
  const [lane, setLane] = useState<Lane>(bookToEdit?.lane ?? LANES[0]);
  const [note, setNote] = useState(bookToEdit?.note ?? '');
  const [tagsText, setTagsText] = useState(
    bookToEdit ? bookToEdit.tags.join(', ') : ''
  );
  const [excerpt, setExcerpt] = useState(bookToEdit?.excerpt ?? '');
  const [gutenberg, setGutenberg] = useState(bookToEdit?.gutenberg ?? '');
  const [librivox, setLibrivox] = useState(bookToEdit?.librivox ?? '');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedAuthor = author.trim();
    if (!trimmedTitle || !trimmedAuthor) return;

    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onSave(
      {
        title: trimmedTitle,
        author: trimmedAuthor,
        lane,
        note:
          note.trim() ||
          'Added to your personal commonplace reading shelf.',
        tags: tags.length > 0 ? tags : ['Personal Pick'],
        excerpt:
          excerpt.trim() ||
          `Tasting note for "${trimmedTitle}" by ${trimmedAuthor}: Add a favorite passage here or use "Ask Gemini" below for a custom style study.`,
        gutenberg: gutenberg.trim() || undefined,
        librivox: librivox.trim() || undefined,
      },
      bookToEdit?.id
    );
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bookEditorTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <button
          type="button"
          className="modal-close"
          aria-label="Close book editor"
          onClick={onClose}
        >
          &times;
        </button>

        <div className="lane-tag">
          {bookToEdit ? 'Edit Shelf Volume' : 'Catalog a New Volume'}
        </div>
        <h2
          className="book-title"
          id="bookEditorTitle"
          style={{ fontSize: '1.9rem', margin: '0.2rem 0 1.1rem' }}
        >
          {bookToEdit ? `Edit “${bookToEdit.title}”` : 'Add a Book to The Cabinet'}
        </h2>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="modal-form-grid">
            <label className="field-label">
              <span>Title *</span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Piranesi"
              />
            </label>
            <label className="field-label">
              <span>Author *</span>
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g., Susanna Clarke"
              />
            </label>
          </div>

          <div className="modal-form-grid">
            <label className="field-label">
              <span>Reading Lane</span>
              <select
                value={lane}
                onChange={(e) => setLane(e.target.value as Lane)}
              >
                {LANES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <label className="field-label">
              <span>Tags (comma-separated)</span>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Short, Dreamy Prose, Audio-Friendly"
              />
            </label>
          </div>

          <label className="field-label">
            <span>Why it belongs in your Cabinet</span>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="A brief note on the mood, voice, or why it caught your eye..."
            />
          </label>

          <label className="field-label">
            <span>Tasting Excerpt or Style Study</span>
            <textarea
              rows={3}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Paste a favorite opening paragraph or tasting note to highlight later..."
            />
          </label>

          <div className="modal-form-grid">
            <label className="field-label">
              <span>Free Text URL (optional)</span>
              <input
                type="url"
                value={gutenberg}
                onChange={(e) => setGutenberg(e.target.value)}
                placeholder="https://www.gutenberg.org/..."
              />
            </label>
            <label className="field-label">
              <span>Free Audio URL (optional)</span>
              <input
                type="url"
                value={librivox}
                onChange={(e) => setLibrivox(e.target.value)}
                placeholder="https://librivox.org/..."
              />
            </label>
          </div>

          <div className="modal-form-actions">
            <div>
              {bookToEdit && onDelete && (
                confirmDelete ? (
                  <div className="link-group">
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => {
                        onDelete(bookToEdit.id);
                        onClose();
                      }}
                    >
                      Confirm Remove
                    </button>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => setConfirmDelete(false)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setConfirmDelete(true)}
                  >
                    Remove Book
                  </button>
                )
              )}
            </div>
            <div className="link-group">
              <button type="button" className="btn" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-brass">
                {bookToEdit ? 'Save Changes' : 'Add to Shelf'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
