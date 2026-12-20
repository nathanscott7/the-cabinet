'use client';

import {
  BOOK_STATUS_OPTIONS,
  BOOKS,
  LANES,
  cmlSearchUrl,
  openLibUrl,
} from '@/data/books';
import type { Book, BookStatus, Lane } from '@/types/cabinet';

interface ReadingShelfProps {
  activeLane: 'all' | Lane;
  onSelectLane: (lane: 'all' | Lane) => void;
  statuses: Record<string, BookStatus>;
  onChangeStatus: (bookId: string, status: BookStatus) => void;
  onOpenExcerpt: (book: Book) => void;
}

export function ReadingShelf({
  activeLane,
  onSelectLane,
  statuses,
  onChangeStatus,
  onOpenExcerpt,
}: ReadingShelfProps) {
  const filteredBooks =
    activeLane === 'all'
      ? BOOKS
      : BOOKS.filter((book) => book.lane === activeLane);

  return (
    <section id="view-shelf">
      <div className="filters" role="group" aria-label="Filter by reading lane">
        <button
          type="button"
          className={`pill ${activeLane === 'all' ? 'active' : ''}`}
          onClick={() => onSelectLane('all')}
        >
          All Lanes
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
                    href={openLibUrl(query)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open Library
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
    </section>
  );
}
