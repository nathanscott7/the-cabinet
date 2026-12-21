'use client';

import {
  BOOK_STATUS_OPTIONS,
  LANES,
  bookshopUrl,
  cmlSearchUrl,
  goodreadsUrl,
} from '@/data/books';
import type { Book, BookStatus, Lane } from '@/types/cabinet';

interface ReadingShelfProps {
  books: Book[];
  activeLane: 'all' | Lane;
  onSelectLane: (lane: 'all' | Lane) => void;
  statuses: Record<string, BookStatus>;
  onChangeStatus: (bookId: string, status: BookStatus) => void;
  onOpenExcerpt: (book: Book) => void;
  onAddBookClick: () => void;
  onEditBookClick: (book: Book) => void;
  onDiscoverClick: () => void;
}

export function ReadingShelf({
  books,
  activeLane,
  onSelectLane,
  statuses,
  onChangeStatus,
  onOpenExcerpt,
  onAddBookClick,
  onEditBookClick,
  onDiscoverClick,
}: ReadingShelfProps) {
  const filteredBooks =
    activeLane === 'all'
      ? books
      : books.filter((book) => book.lane === activeLane);

  return (
    <section id="view-shelf">
      <div className="shelf-toolbar">
        <div className="filters" role="group" aria-label="Filter by reading lane">
          <button
            type="button"
            className={`pill ${activeLane === 'all' ? 'active' : ''}`}
            onClick={() => onSelectLane('all')}
          >
            All Lanes ({books.length})
          </button>
          {LANES.map((lane) => (
            <button
              key={lane}
              type="button"
              className={`pill ${activeLane === lane ? 'active' : ''}`}
              onClick={() => onSelectLane(lane)}
            >
              {lane}
            </button>
          ))}
        </div>

        <div className="shelf-actions">
          <button
            type="button"
            className="btn btn-brass"
            onClick={onDiscoverClick}
          >
            ✦ Discover Books (AI)
          </button>
          <button type="button" className="btn" onClick={onAddBookClick}>
            + Add Book
          </button>
        </div>
      </div>

      {filteredBooks.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: '2rem' }}>
          <p style={{ margin: '0 0 0.85rem', color: 'var(--ink-muted)', fontStyle: 'italic' }}>
            No volumes in this lane yet. Add one yourself or ask the AI curator
            for fresh picks.
          </p>
          <div className="link-group" style={{ justifyContent: 'center' }}>
            <button
              type="button"
              className="btn btn-brass"
              onClick={onDiscoverClick}
            >
              ✦ Discover Books (AI)
            </button>
            <button type="button" className="btn" onClick={onAddBookClick}>
              + Add Book
            </button>
          </div>
        </div>
      ) : (
        <div className="book-grid">
          {filteredBooks.map((book) => {
            const status = statuses[book.id] || 'saved';
            const query = `${book.title} ${book.author}`;

            return (
              <article key={book.id} className="book-card">
                <div className="lane-tag">{book.lane}</div>
                <h3 className="book-title">{book.title}</h3>
                <div className="book-author">{book.author}</div>
                <p className="book-note">{book.note}</p>

                <div className="tag-row">
                  {book.tags.map((tag) => (
                    <span key={tag} className="chip">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="card-actions">
                  <div className="link-group">
                    <button
                      type="button"
                      className="btn btn-brass"
                      onClick={() => onOpenExcerpt(book)}
                    >
                      Taste / Excerpt
                    </button>
                    <select
                      aria-label={`Reading status for ${book.title}`}
                      className="status-select"
                      value={status}
                      onChange={(e) =>
                        onChangeStatus(book.id, e.target.value as BookStatus)
                      }
                    >
                      {BOOK_STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => onEditBookClick(book)}
                      aria-label={`Edit ${book.title}`}
                    >
                      Edit
                    </button>
                  </div>

                  <div className="link-group">
                    <a
                      className="btn"
                      href={cmlSearchUrl(query)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Print / Libby (CML)
                    </a>
                    <a
                      className="btn"
                      href={goodreadsUrl(query)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Goodreads
                    </a>
                    <a
                      className="btn"
                      href={bookshopUrl(query)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Bookshop.org
                    </a>
                    {book.gutenberg && (
                      <a
                        className="btn"
                        href={book.gutenberg}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Free Text
                      </a>
                    )}
                    {book.librivox && (
                      <a
                        className="btn"
                        href={book.librivox}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Free Audio
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
