'use client';
import { fmt } from './primitives';
import { Layers, CalendarDays } from 'lucide-react';
import type { Snapshot } from '../../lib/engine';

export default function RosterPatternStatus({
  snapshot,
  writable,
  onCreate,
}: {
  snapshot: Snapshot;
  writable: boolean;
  onCreate: () => void;
}) {
  const known = new Set(snapshot.shifts.map((shift) => shift.id));
  const dates = new Set(
    snapshot.occurrences.filter((duty) => !duty.deleted && known.has(duty.shiftId)).map((duty) => duty.date)
  );
  if (snapshot.patterns.length) return null;
  const ordered = [...dates].sort();
  const label = (d: string) => fmt(d, { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <article className="pattern-empty">
      {dates.size ? <CalendarDays size={26} /> : <Layers size={26} />}
      <h2>
        {dates.size
          ? 'Your shifts are on the calendar'
          : writable
            ? 'Set up your work schedule'
            : 'No repeating schedule'}
      </h2>
      {dates.size > 0 && (
        <div className="schedule-range">
          {label(ordered[0])}
          {dates.size > 1 && ' – ' + label(ordered[ordered.length - 1])}
        </div>
      )}
      <p>
        {dates.size
          ? `${dates.size} shifts were added individually.`
          : writable
            ? 'Choose how you normally work and Shiftly will fill the calendar for you.'
            : 'The owner has not added a repeating schedule. Check the calendar for individual shifts.'}
      </p>
      {writable && !dates.size && (
        <div className="pattern-status-actions">
          <button className="quiet-button" onClick={onCreate}>
            Set up my schedule
          </button>
        </div>
      )}
    </article>
  );
}
