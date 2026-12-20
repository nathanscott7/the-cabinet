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
            C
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
