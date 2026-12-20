import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'The Cabinet — Commonplace Book & Reader',
    short_name: 'The Cabinet',
    description:
      'An heirloom commonplace book, reading shelf, and companion excerpt reader.',
    start_url: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#F5EFE4',
    theme_color: '#4A1D2B',
    categories: ['books', 'lifestyle', 'productivity'],
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
