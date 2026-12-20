'use client';

import type { Note } from '@/types/cabinet';

interface DashboardStripProps {
  completedCount: number;
  weeklyTarget: number;
  onUpdateTarget: (val: string) => void;
  drawnQuote: Note | null;
  onDrawRandomQuote: () => void;
}

export function DashboardStrip({
  completedCount,
  weeklyTarget,
  onUpdateTarget,
  drawnQuote,
  onDrawRandomQuote,
}: DashboardStripProps) {
  const pct = Math.min(100, Math.round((completedCount / weeklyTarget) * 100));

  return (
    <section className="dashboard-strip">
      <div className="panel">
        <div className="panel-title">Gentle Reading Goal</div>
        <div className="goal-row">
          <div className="goal-text">
            {completedCount} of {weeklyTarget} tasted or active this week
          </div>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="goal-controls">
          <label htmlFor="weeklyTargetInput">Weekly target:</label>
          <input
            id="weeklyTargetInput"
            type="number"
            min={1}
            max={20}
            value={weeklyTarget}
            onChange={(e) => onUpdateTarget(e.target.value)}
          />
          <span>books / excerpts / chapters</span>
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">Daily Cabinet Draw</div>
        <p className="cabinet-quote">
          {drawnQuote
            ? `“${drawnQuote.text}”`
            : '“I am a strange loop of velvet shadow and a surprisingly stubborn heart.”'}
        </p>
        <div className="cabinet-source">
          {drawnQuote
            ? `${drawnQuote.source} · ${drawnQuote.tag}`
            : 'From your starter commonplace shelf'}
        </div>
        <button
          type="button"
          className="btn btn-brass"
          onClick={onDrawRandomQuote}
        >
          Draw Another Line
        </button>
      </div>
    </section>
  );
}
