'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function subscribeDisplayMode(callback: () => void) {
  const mql = window.matchMedia('(display-mode: standalone)');
  mql.addEventListener('change', callback);
  window.addEventListener('appinstalled', callback);
  return () => {
    mql.removeEventListener('change', callback);
    window.removeEventListener('appinstalled', callback);
  };
}

function getIsStandalone(): boolean {
  if (typeof window === 'undefined') return true;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    nav.standalone === true
  );
}

function getServerStandalone(): boolean {
  return true;
}

export function InstallAppButton() {
  const isStandalone = useSyncExternalStore(
    subscribeDisplayMode,
    getIsStandalone,
    getServerStandalone
  );

  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  // Register offline Service Worker & check for fresh deploys immediately
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => reg.update())
        .catch(() => {
          // Ignore registration errors in unsupported contexts
        });
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setDeferredPrompt(null);
      setShowGuide(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  useEffect(() => {
    if (!showGuide) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showGuide]);

  if (isStandalone) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        className="btn btn-ghost-light"
        onClick={() => void handleInstallClick()}
      >
        Install App
      </button>

      {showGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="installGuideTitle"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowGuide(false);
            }}
          >
            <div className="modal" style={{ maxWidth: '480px' }}>
              <button
                type="button"
                className="modal-close"
                aria-label="Close install instructions"
                onClick={() => setShowGuide(false)}
              >
                &times;
              </button>
              <div className="lane-tag">iPhone, iPad &amp; Android</div>
              <h2
                className="book-title"
                id="installGuideTitle"
                style={{ fontSize: '1.8rem', margin: '0.25rem 0 0.75rem' }}
              >
                Install The Cabinet
              </h2>
              <p style={{ margin: '0 0 0.9rem', fontSize: '0.94rem' }}>
                Add <strong>The Cabinet</strong> to your home screen for a
                fullscreen, offline-ready app experience:
              </p>
              <div className="install-steps">
                <div className="install-step">
                  <strong>iPhone / iPad (Safari):</strong> Tap the{' '}
                  <strong>Share</strong> button, scroll down, and tap{' '}
                  <strong>Add to Home Screen</strong>.
                </div>
                <div className="install-step">
                  <strong>Android (Chrome):</strong> Tap the{' '}
                  <strong>⋮ menu</strong> in the top-right corner and tap{' '}
                  <strong>Install app</strong> or{' '}
                  <strong>Add to Home screen</strong>.
                </div>
              </div>
              <div
                style={{
                  marginTop: '1.1rem',
                  display: 'flex',
                  justifyContent: 'flex-end',
                }}
              >
                <button
                  type="button"
                  className="btn btn-brass"
                  onClick={() => setShowGuide(false)}
                >
                  Got it
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
