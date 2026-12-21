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
    id: 'indelicacy',
    title: 'Indelicacy',
    author: 'Amina Cain',
    lane: 'Painterly & Eccentric Gothic',
    note: 'Spare, luminous, painterly interiority—reads gently in short sittings and feels like walking through a quiet museum.',
    tags: ['2020', 'Short', 'Ebook & Audio', 'Dreamy Prose'],
    excerpt:
      'A companion tasting note: This novel moves in quiet, sunlit rooms and velvet silences, following a woman who longs to write while moving between domestic duty and artistic wonder. (Highlight this line if you want to remember the pacing—or tap "Ask Gemini" below for a custom style study.)',
  },
  {
    id: 'piranesi',
    title: 'Piranesi',
    author: 'Susanna Clarke',
    lane: 'Painterly & Eccentric Gothic',
    note: 'An infinite house of marble statues, tidal staircases, and journals kept by a wonderfully innocent, curious heart.',
    tags: ['2020', 'Short', 'Audio-Friendly', 'Wonder'],
    excerpt:
      'Style study: Told through tender, meticulous journal entries, Piranesi turns a surreal classical labyrinth into a place of quiet reverence, mystery, and fierce gentleness.',
  },
  {
    id: 'mexican-gothic',
    title: 'Mexican Gothic',
    author: 'Silvia Moreno-Garcia',
    lane: 'Period Romance & Shadow',
    note: 'Glamorous 1950s Mexico City debutante meets a decaying misty estate—lush gothic dread with wit and courage.',
    tags: ['2020', 'Ebook & Audio', 'Period Gothic', 'Lush'],
    excerpt:
      'Style study: Velvet gowns, damp mountain fog, and a crumbling hilltop mansion—an atmospheric modern gothic anchored by a sharp, warm-hearted heroine who refuses to dim her light.',
  },
  {
    id: 'night-circus',
    title: 'The Night Circus',
    author: 'Erin Morgenstern',
    lane: 'Period Romance & Shadow',
    note: 'A black-and-white Victorian-era circus that opens only at dusk—candlelit magic, sensory beauty, and tender longing.',
    tags: ['2011', 'Audio-Friendly', 'Period Magic', 'Romance'],
    excerpt:
      'Style study: Caramel, woodsmoke, ticking clocks, and striped tents filled with impossible gardens—each chapter reads like a miniature diorama of enchantment and devotion.',
  },
  {
    id: 'bear-and-nightingale',
    title: 'The Bear and the Nightingale',
    author: 'Katherine Arden',
    lane: 'Folk Dread & Uncanny Magic',
    note: 'Wintry folklore, hearth spirits, and a wild-hearted young woman defending the quiet magic at the edge of the forest.',
    tags: ['2017', 'Ebook & Audio', 'Folk Magic', 'Atmospheric'],
    excerpt:
      'Style study: Snowbound wooden houses, flickering icons, and forest spirits watching from the frost—rich folkloric dread balanced by deep loyalty and wonder.',
  },
  {
    id: 'nettle-and-bone',
    title: 'Nettle & Bone',
    author: 'T. Kingfisher',
    lane: 'Folk Dread & Uncanny Magic',
    note: 'A dark, eccentric fairytale quest with bone-dogs, dust-wives, and an unexpectedly warm, gentle-hearted heroine.',
    tags: ['2022', 'Short', 'Ebook & Audio', 'Good Heart'],
    excerpt:
      'Style study: Oddball gothic fairytale magic that feels cozy even in the catacombs—wry, inventive, and rooted in quiet kindness.',
  },
  {
    id: 'braiding-sweetgrass',
    title: 'Braiding Sweetgrass',
    author: 'Robin Wall Kimmerer',
    lane: 'Stillness & Creative Spirit',
    note: 'Botanical science braided with poetic gratitude—luminous, unhurried essays read by the author, ideal for daily walks.',
    tags: ['2013', 'Walk Companion', 'Audio-First', 'Botanical'],
    excerpt:
      'Style study: Gentle, observant reflections on reciprocity, wild strawberries, and paying close attention to the living world—each essay leaves the mind quieter and more awake.',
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
