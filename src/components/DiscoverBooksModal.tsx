'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { LANES } from '@/data/books';
import type { Book, Lane } from '@/types/cabinet';

interface DiscoverBooksModalProps {
  isOpen: boolean;
  existingTitles: string[];
  recentNotes: string[];
  onClose: () => void;
  onAddBook: (book: Omit<Book, 'id'>) => void;
}

type RecommendedBook = Omit<Book, 'id'> & { year?: number };

const MOOD_SUGGESTIONS = [
  'Short gothic novellas with a tender heart',
  'Dreamy, painterly prose for a rainy afternoon',
  'Folk magic & cozy woodland eeriness',
  'Lush period romance with candlelit shadow',
  'Gentle, meditative books for long walks',
];

export function DiscoverBooksModal({
  isOpen,
  existingTitles,
  recentNotes,
  onClose,
  onAddBook,
}: DiscoverBooksModalProps) {
  const [lane, setLane] = useState<'all' | Lane>('all');
  const [format, setFormat] = useState<
    'any-online' | 'free-public-domain' | 'audiobook' | 'ebook'
  >('any-online');
  const [era, setEra] = useState<'2000-plus' | 'any'>('2000-plus');
  const [moodPrompt, setMoodPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<RecommendedBook[]>([]);
  const [addedTitles, setAddedTitles] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const fetchRecommendations = async (customMood?: string) => {
    setLoading(true);
    setError(null);
    const activeMood = customMood ?? moodPrompt;

    try {
      const res = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lane,
          format,
          era,
          moodPrompt: activeMood,
          existingTitles: [
            ...existingTitles,
            ...results.map((r) => r.title),
          ],
          recentNotes,
        }),
      });

      const data = (await res.json()) as {
        recommendations?: RecommendedBook[];
        error?: string;
      };

      if (!res.ok || !data.recommendations) {
        setError(data.error || 'Could not summon recommendations right now.');
        return;
      }

      setResults(data.recommendations);
    } catch {
      setError('Network error while contacting the Cabinet curator.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void fetchRecommendations();
  };

  const handleAdd = (rec: RecommendedBook) => {
    const { year, ...bookFields } = rec;
    const tags =
      year && !bookFields.tags.includes(String(year))
        ? [...bookFields.tags, String(year)]
        : bookFields.tags;
    onAddBook({ ...bookFields, tags });
    setAddedTitles((prev) => new Set(prev).add(rec.title));
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="discoverTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal modal-wide">
        <button
          type="button"
          className="modal-close"
          aria-label="Close AI discovery"
          onClick={onClose}
        >
          &times;
        </button>

        <div className="lane-tag">On-Demand Literary Curator</div>
        <h2
          className="book-title"
          id="discoverTitle"
          style={{ fontSize: '1.95rem', margin: '0.2rem 0 0.4rem' }}
        >
          Discover Fresh Volumes
        </h2>
        <p
          style={{
            margin: '0 0 1.1rem',
            fontSize: '0.9rem',
            color: 'var(--ink-muted)',
          }}
        >
          Defaults to books published <strong>2000 &amp; newer</strong>, widely
          available online &amp; on mobile in ebook, audiobook, or print.
        </p>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="modal-form-grid">
            <label className="field-label">
              <span>Reading Lane</span>
              <select
                value={lane}
                onChange={(e) => setLane(e.target.value as 'all' | Lane)}
              >
                <option value="all">Surprise Me (Any Lane)</option>
                {LANES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <label className="field-label">
              <span>Online / Mobile Format</span>
              <select
                value={format}
                onChange={(e) =>
                  setFormat(
                    e.target.value as
                      | 'any-online'
                      | 'free-public-domain'
                      | 'audiobook'
                      | 'ebook'
                  )
                }
              >
                <option value="any-online">Any Online / Mobile (Audio, Ebook, or Print)</option>
                <option value="audiobook">Audiobook-Friendly (Libby / Audible)</option>
                <option value="ebook">Mobile Ebook (Libby / Kindle / Apple Books)</option>
                <option value="free-public-domain">Free Online &amp; Public Domain (Classics)</option>
              </select>
            </label>
          </div>

          <div className="modal-form-grid">
            <label className="field-label">
              <span>Publication Era</span>
              <select
                value={format === 'free-public-domain' ? 'any' : era}
                disabled={format === 'free-public-domain'}
                onChange={(e) => setEra(e.target.value as '2000-plus' | 'any')}
              >
                <option value="2000-plus">Modern &amp; Recent (2000 &amp; Up)</option>
                <option value="any">Any Era (Include Older Classics)</option>
              </select>
            </label>
            <label className="field-label">
              <span>Mood, craving, or prompt (optional)</span>
              <input
                type="text"
                value={moodPrompt}
                onChange={(e) => setMoodPrompt(e.target.value)}
                placeholder="e.g., short modern gothic with a warm heart"
              />
            </label>
          </div>

          <div className="mood-chips">
            {MOOD_SUGGESTIONS.map((mood) => (
              <button
                key={mood}
                type="button"
                className="pill"
                style={{ fontSize: '0.7rem', padding: '0.28rem 0.7rem' }}
                onClick={() => {
                  setMoodPrompt(mood);
                  void fetchRecommendations(mood);
                }}
                disabled={loading}
              >
                ✦ {mood}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              type="submit"
              className="btn btn-brass"
              disabled={loading}
            >
              {loading
                ? 'Consulting the Curator...'
                : results.length > 0
                  ? '✦ Draw 3 More Books'
                  : '✦ Curate 3 Books'}
            </button>
          </div>
        </form>

        {error && (
          <div className="discover-error" role="alert">
            {error}
          </div>
        )}

        {loading && (
          <div className="discover-loading">
            Searching modern bookshelves, audio catalogs, and candlelit releases…
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="discover-results">
            {results.map((rec) => {
              const isAdded =
                addedTitles.has(rec.title) ||
                existingTitles.some(
                  (t) => t.toLowerCase() === rec.title.toLowerCase()
                );

              return (
                <article key={`${rec.title}-${rec.author}`} className="discover-card">
                  <div className="lane-tag">{rec.lane}</div>
                  <h3
                    className="book-title"
                    style={{ fontSize: '1.45rem', margin: '0.15rem 0' }}
                  >
                    {rec.title}
                  </h3>
                  <div className="book-author" style={{ marginBottom: '0.45rem' }}>
                    {rec.author}
                    {rec.year ? ` · ${rec.year}` : ''}
                  </div>
                  <p className="book-note" style={{ marginBottom: '0.55rem' }}>
                    {rec.note}
                  </p>
                  <div className="tag-row" style={{ marginBottom: '0.7rem' }}>
                    {rec.tags.map((t) => (
                      <span key={t} className="chip">
                        {t}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    className={isAdded ? 'btn' : 'btn btn-brass'}
                    disabled={isAdded}
                    onClick={() => handleAdd(rec)}
                  >
                    {isAdded ? 'Added to Shelf ✓' : '+ Add to Reading Shelf'}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
