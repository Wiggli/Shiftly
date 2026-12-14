'use client';
import { fmt } from './primitives';
import { Layers, CalendarDays } from 'lucide-react';
import type { Snapshot } from '../../lib/engine';

export default function RosterPatternStatus({
  snapshot,
  writable,
  onCreate,
  onUseDates,
}: {
  snapshot: Snapshot;
  writable: boolean;
  onCreate: () => void;
  onUseDates: () => void;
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
          ? `${dates.size} shifts were added individually. You can keep adding days, or set up your usual schedule.`
          : writable
            ? 'Choose how you normally work and Shiftly will fill the calendar for you.'
            : 'The owner has not added a repeating schedule. Check the calendar for individual shifts.'}
      </p>
      {dates.size > 0 && (
        <p className="pattern-explanation">
          A repeating schedule fills your usual shifts automatically. Individual day changes stay in place.
        </p>
      )}
      {writable && (
        <div className="pattern-status-actions">
          {dates.size > 0 && (
            <button className="primary" onClick={onUseDates}>
              Continue existing roster
            </button>
          )}
          <button className={dates.size ? 'text-button' : 'quiet-button'} onClick={onCreate}>
            Set up my schedule
          </button>
        </div>
      )}
      {writable && dates.size > 0 && (
        <small>Review your last cycle and check the next dates before saving.</small>
      )}
    </article>
  );
}
