import { useState } from 'react';
import { addDays, type Snapshot } from '../../lib/engine';
import { recentCycle } from '../../lib/roster-planning';
import { selectionPattern, dateRange } from '../../lib/roster-edit';
import { Field, Sheet, ShiftChip, fmt } from './primitives';

export default function ContinueRoster({
  snapshot,
  onClose,
  onSelect,
  onReview,
}: {
  snapshot: Snapshot;
  onClose: () => void;
  onSelect: () => void;
  onReview: (items: string[], start: string) => void;
}) {
  const cycle = recentCycle(snapshot);
  const [first, setFirst] = useState(() =>
    cycle ? addDays(cycle.last, 1 - (cycle.length || Math.min(7, cycle.available))) : ''
  );
  if (!cycle)
    return (
      <Sheet title="Continue existing roster" onClose={onClose}>
        <p>No saved shifts to continue.</p>
      </Sheet>
    );
  const { last, length } = cycle;
  const start = addDays(last, 1);
  const items =
    first && first <= last && first >= addDays(last, -365)
      ? selectionPattern(snapshot, dateRange(first, last))
      : [];
  const label = (d: string) => fmt(d, { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <Sheet title="Continue existing roster" onClose={onClose}>
      <p className="hint">
        Your last saved shift is on {label(last)}. Choose the days to repeat from{' '}
        <strong>{label(start)}</strong>.
      </p>
      <div className="cycle-options">
        {[...new Set([length, 4, 7, 12, 14, 28])]
          .filter((n) => n && n <= cycle.available)
          .map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={items.length === n}
              onClick={() => setFirst(addDays(last, 1 - n))}
            >
              {n} days{n === length ? ' · suggested' : ''}
            </button>
          ))}
      </div>
      <Field label="First day of the last cycle">
        <input
          type="date"
          min={addDays(last, -365)}
          max={last}
          value={first}
          onChange={(e) => setFirst(e.target.value)}
        />
      </Field>
      {items.length > 0 ? (
        <>
          <h3 className="section-title">
            {items.length} {items.length === 1 ? 'day' : 'days'} ending {label(last)}
          </h3>
          <div className="cycle-strip">
            {items.map((id, i) => {
              const shift = snapshot.shifts.find((sh) => sh.id === id);
              return (
                <div key={i}>
                  <small>{fmt(addDays(first, i), { day: 'numeric', month: 'short' })}</small>
                  {shift ? <ShiftChip shift={shift} compact /> : 'Blank'}
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <p role="alert">Choose a valid cycle of up to 366 days.</p>
      )}
      {items.includes('') && (
        <p role="status">
          Some dates are blank. Assign Rest or Off explicitly, or edit the sequence during review.
        </p>
      )}
      <p className="hint">
        Only the shifts repeat. Leave entries, overtime and notes stay on their original dates.
      </p>
      <button className="primary full" disabled={!items.some(Boolean)} onClick={() => onReview(items, start)}>
        Review next cycle
      </button>
      <button className="text-button full" onClick={onSelect}>
        Select dates on calendar
      </button>
    </Sheet>
  );
}
