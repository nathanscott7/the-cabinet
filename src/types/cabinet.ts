export type ThemeMode = 'vellum' | 'candlelight';

export type BookStatus = 'saved' | 'tasted' | 'listening' | 'reading' | 'finished';

export type NoteColor = 'brass' | 'rose' | 'sage';

export type Lane =
  | 'Painterly & Eccentric Gothic'
  | 'Folk Dread & Uncanny Magic'
  | 'Period Romance & Shadow'
  | 'Stillness & Creative Spirit';

export type NoteTag =
  | 'Innocent Romance'
  | 'Uncanny Magic'
  | 'Period Voice'
  | 'Stillness & Spirit';

export interface Book {
  id: string;
  title: string;
  author: string;
  lane: Lane;
  note: string;
  tags: string[];
  excerpt: string;
  gutenberg?: string;
  librivox?: string;
}

export interface Note {
  id: string;
  text: string;
  source: string;
  tag: NoteTag | string;
  color: NoteColor;
}

export interface CabinetState {
  theme: ThemeMode;
  weeklyTarget: number;
  statuses: Record<string, BookStatus>;
  notes: Note[];
  books: Book[];
}
