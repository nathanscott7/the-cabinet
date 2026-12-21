'use client';

import type { ChangeEvent } from 'react';
import type { ThemeMode } from '@/types/cabinet';
import { InstallAppButton } from './InstallAppButton';

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onExportBackup: () => void;
  onImportBackup: (event: ChangeEvent<HTMLInputElement>) => void;
}

export function Header({
  theme,
  onToggleTheme,
  onExportBackup,
  onImportBackup,
}: HeaderProps) {
  return (
    <header>
      <div className="header-inner">
        <div className="brand">
          <div className="crest" aria-hidden="true">
            <svg
              width="34"
              height="34"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Pressed botanical sprig peeking from top */}
              <path
                d="M23 9C24.5 5.5 28 4 30.5 4.2C29.8 7 27.5 9.2 24 10"
                stroke="#99AC74"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="29.5" cy="5.2" r="1.4" fill="#EBD0D5" />
              {/* Ribbon bookmark tail peeking from bottom */}
              <path
                d="M21 32.5V37.5L23 35.8L25 37.5V32.5"
                fill="#DFB66A"
              />
              {/* Cream paper block peeking right & bottom */}
              <rect
                x="11"
                y="9"
                width="20"
                height="24"
                rx="2.5"
                fill="#FAF4EA"
                stroke="#D4AA63"
                strokeWidth="0.9"
              />
              {/* Leather journal cover */}
              <rect
                x="9"
                y="7.5"
                width="19.5"
                height="24.5"
                rx="2.2"
                fill="#9E485D"
                stroke="#DFB66A"
                strokeWidth="1.2"
              />
              {/* Stitched moss/burgundy spine band */}
              <path
                d="M11.2 7.5H13.6V32H11.2C10 32 9 31 9 29.8V9.7C9 8.5 10 7.5 11.2 7.5Z"
                fill="#4A1D2B"
              />
              {/* Spine stitching details */}
              <line x1="10.2" y1="11.5" x2="12.5" y2="11.5" stroke="#DFB66A" strokeWidth="1" strokeLinecap="round" />
              <line x1="10.2" y1="19.7" x2="12.5" y2="19.7" stroke="#DFB66A" strokeWidth="1" strokeLinecap="round" />
              <line x1="10.2" y1="28" x2="12.5" y2="28" stroke="#DFB66A" strokeWidth="1" strokeLinecap="round" />
              {/* Decorative cream bookplate label on cover */}
              <rect
                x="16.5"
                y="11.2"
                width="8.5"
                height="5.2"
                rx="1"
                fill="#FAF4EA"
                fillOpacity="0.92"
                stroke="#DFB66A"
                strokeWidth="0.7"
              />
              <line x1="18.3" y1="13.2" x2="23.2" y2="13.2" stroke="#4A1D2B" strokeWidth="0.8" strokeLinecap="round" />
              <line x1="19.1" y1="14.9" x2="22.4" y2="14.9" stroke="#C26B7E" strokeWidth="0.7" strokeLinecap="round" />
              {/* Wrap-around twine/elastic cord */}
              <line
                x1="9"
                y1="21.2"
                x2="29"
                y2="21.2"
                stroke="#FAF4EA"
                strokeWidth="1.2"
                strokeOpacity="0.9"
              />
              {/* Antique brass heart locket charm */}
              <path
                d="M21 23.2C21 22.3 20.1 21.7 19.3 22.1C18.6 22.4 18.5 23.3 19.1 23.9L21 25.8L22.9 23.9C23.5 23.3 23.4 22.4 22.7 22.1C21.9 21.7 21 22.3 21 23.2Z"
                fill="#DFB66A"
                stroke="#4A1D2B"
                strokeWidth="0.55"
              />
            </svg>
          </div>
          <div>
            <h1>The Cabinet</h1>
            <p>Commonplace Book &amp; Companion Reader</p>
          </div>
        </div>
        <div className="header-actions">
          <InstallAppButton />
          <button
            type="button"
            className="btn btn-ghost-light"
            onClick={onToggleTheme}
          >
            {theme === 'candlelight' ? 'Linen & Rose' : 'Candlelight Study'}
          </button>
          <button
            type="button"
            className="btn btn-ghost-light"
            onClick={onExportBackup}
          >
            Export Backup
          </button>
          <label className="btn btn-ghost-light" style={{ cursor: 'pointer' }}>
            Import Backup
            <input
              type="file"
              accept=".json"
              style={{ display: 'none' }}
              onChange={onImportBackup}
            />
          </label>
        </div>
      </div>
    </header>
  );
}
