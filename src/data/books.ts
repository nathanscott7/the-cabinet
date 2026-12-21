import type { Book, BookStatus, CabinetState, Lane, NoteTag } from '@/types/cabinet';

export const LANES: Lane[] = [
  'Painterly & Eccentric Gothic',
  'Folk Dread & Uncanny Magic',
  'Period Romance & Shadow',
  'Stillness & Creative Spirit',
];

export const NOTE_TAGS: NoteTag[] = [
  'Innocent Romance',
  'Uncanny Magic',
  'Period Voice',
  'Stillness & Spirit',
];

export const BOOK_STATUS_OPTIONS: { value: BookStatus; label: string }[] = [
  { value: 'saved', label: 'Saved' },
  { value: 'tasted', label: 'Tasted (Excerpt)' },
  { value: 'listening', label: 'Listening (Walk)' },
  { value: 'reading', label: 'Reading' },
  { value: 'finished', label: 'Finished' },
];

export const BOOKS: Book[] = [
  {
    id: 'carmilla',
    title: 'Carmilla',
    author: 'J. Sheridan Le Fanu',
    lane: 'Period Romance & Shadow',
    note: 'Foundational Victorian vampire novella—lush, eerie, dreamlike, and public domain with free text and audio.',
    tags: ['Public Domain', 'Short', 'Audio-Friendly', 'Gothic'],
    excerpt:
      'I remember the castle well: it stood solitary, surrounded by a forest of noble trees, and the moonlight fell softly across the courtyard where the old stone fountain murmured to itself in the dark. We are taught to fear what walks at dusk, yet there is a strange tenderness in the shadows when a heart is lonely enough to invite them in.',
    gutenberg: 'https://www.gutenberg.org/ebooks/10007',
    librivox: 'https://librivox.org/search?q=Carmilla&search_form=advanced',
  },
  {
    id: 'indelicacy',
    title: 'Indelicacy',
    author: 'Amina Cain',
    lane: 'Painterly & Eccentric Gothic',
    note: 'Spare, luminous, painterly interiority—reads gently in short sittings and feels like walking through a quiet museum.',
    tags: ['Short', 'Dreamy Prose', 'Art-Infused'],
    excerpt:
      'A companion tasting note: This novel moves in quiet, sunlit rooms and velvet silences, following a woman who longs to write while moving between domestic duty and artistic wonder. (Highlight this line if you want to remember the pacing—or tap "Ask Gemini" below for a custom style study.)',
  },
  {
    id: 'hill-house',
    title: 'The Haunting of Hill House',
    author: 'Shirley Jackson',
    lane: 'Folk Dread & Uncanny Magic',
    note: 'Uncanny domestic gothic with a lonely, strangely tender core underneath the dread.',
    tags: ['Audio-Friendly', 'Classic Dread', 'Good Heart'],
    excerpt:
      'Style study: Hill House is famous for making architecture feel alive and watching—yet the true ache of the story lives inside Eleanor, a young woman longing desperately for a home, innocence, and gentle belonging.',
  },
  {
    id: 'lolly-willowes',
    title: 'Lolly Willowes',
    author: 'Sylvia Townsend Warner',
    lane: 'Folk Dread & Uncanny Magic',
    note: 'Period-set, softly magical, gently rebellious, and full of warmth and wit.',
    tags: ['Short', 'Period Magic', 'Warm Core'],
    excerpt:
      'Style study: A spinster aunt slips quietly away from her overbearing London family to live in the woods of Great Mop—trading polite parlors for mist, quiet magic, and a fierce tenderness for her own soul.',
  },
  {
    id: 'bloody-chamber',
    title: 'The Bloody Chamber',
    author: 'Angela Carter',
    lane: 'Painterly & Eccentric Gothic',
    note: 'Opulent fairytale horror in short stories—rich sensory detail perfect for sampling one tale at a time.',
    tags: ['Short Stories', 'Lush Imagery', 'Period'],
    excerpt:
      'Style study: Think velvet curtains, silver candlesticks, and dark castles turned inside out—lush Victorian excess meeting sharp, surreal fairytale magic.',
  },
  {
    id: 'castle-living',
    title: 'We Have Always Lived in the Castle',
    author: 'Shirley Jackson',
    lane: 'Folk Dread & Uncanny Magic',
    note: 'Intimate, eerie, oddly sweet sisterly devotion set inside an isolated estate.',
    tags: ['Short', 'Audio-Friendly', 'Uncanny'],
    excerpt:
      'Style study: Crisp, rhythmic, almost childlike narration that turns ordinary garden paths and cups of sugar into quiet spells of protection and dread.',
  },
  {
    id: 'the-prophet',
    title: 'The Prophet',
    author: 'Kahlil Gibran',
    lane: 'Stillness & Creative Spirit',
    note: 'Luminous, poetic meditations on love, work, sorrow, and stillness—short chapters ideal for daily walks, free online and in audio.',
    tags: ['Public Domain', 'Free Online', 'Audio-Friendly', 'Short'],
    excerpt:
      'Style study: Gibran writes in rhythmic, candlelit parables where everyday life—walking, loving, creating, letting go—becomes a quiet doorway back to clarity, compassion, and wonder.',
    gutenberg: 'https://www.gutenberg.org/ebooks/58585',
    librivox: 'https://librivox.org/search?q=The+Prophet+Gibran&search_form=advanced',
  },
];

export const DEFAULT_STATE: CabinetState = {
  theme: 'vellum',
  weeklyTarget: 3,
  statuses: {},
  notes: [
    {
      id: 'seed-1',
      text: 'Haunting with a good heart underneath—innocent romance, candlelight, and a touch of uncanny magic.',
      source: 'Your Novel Compass',
      tag: 'Innocent Romance',
      color: 'brass',
    },
    {
      id: 'seed-2',
      text: 'We are taught to fear what walks at dusk, yet there is a strange tenderness in the shadows when a heart is lonely enough to invite them in.',
      source: 'Carmilla (Excerpt)',
      tag: 'Period Voice',
      color: 'rose',
    },
  ],
  books: BOOKS,
};

export function cmlSearchUrl(query: string): string {
  return `https://cml.bibliocommons.com/v2/search?query=${encodeURIComponent(query)}&searchType=smart`;
}

export function goodreadsUrl(query: string): string {
  return `https://www.goodreads.com/search?q=${encodeURIComponent(query)}`;
}

export function bookshopUrl(query: string): string {
  return `https://bookshop.org/search?keywords=${encodeURIComponent(query)}`;
}
