import { useState } from 'react';
import type { Shift } from '../../lib/engine';
import { dateRange } from '../../lib/roster-edit';
import { Sheet, ShiftChip, fmt } from './primitives';

type Props = {
  dates: string[];
  month: string;
  shifts: Shift[];
  change: boolean;
  close: () => void;
  apply: (id: string) => void;
  select: (dates: string[], extend?: boolean) => void;
  move: () => void;
  paste?: () => void;
  quickAssign: () => void;
};

export default function SelectedDates({
  dates,
  month,
  shifts,
  change,
  close,
  apply,
  select,
  move,
  paste,
  quickAssign,
}: Props) {
  const [from, setFrom] = useState(dates[0]);
  const [to, setTo] = useState(dates[dates.length - 1]);
  const [error, setError] = useState('');
  const first = month + '-01';
  const last = new Date(first + 'T12:00:00Z');
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  const all = dateRange(first, last.toISOString().slice(0, 10));
  const weekend = (date: string) => [0, 6].includes(new Date(date + 'T12:00:00Z').getUTCDay());
  return (
    <Sheet title={change ? 'Change shift' : 'Selected dates'} onClose={close}>
      <p className="hint">
        {dates.length === 1 ? fmt(dates[0]) : dates.length + ' dates selected'} · Notes and entries stay on
        their dates.
      </p>
      <div className="phone-menu-list selection-options">
        {change ? (
          shifts.map((shift) => (
            <button
              key={shift.id}
              aria-label={(shift.category === 'Leave' ? 'Add ' : 'Assign ') + shift.name}
              onClick={() => apply(shift.id)}
            >
              <ShiftChip shift={shift} compact />
              <span>{shift.category === 'Leave' ? 'Add ' + shift.name + ' and keep shift' : shift.name}</span>
              {shift.start && (
                <small>
                  {shift.start}–{shift.end}
                </small>
              )}
            </button>
          ))
        ) : (
          <>
            <button onClick={move}>Move shifts</button>
            {paste && <button onClick={paste}>Paste copied shifts</button>}
            <button onClick={() => apply('')} className="danger">
              Clear shifts
            </button>
            <h3>Selection</h3>
            {dates.length === 1 && (
              <button onClick={() => select(dates, true)}>Select through another date</button>
            )}
            <details className="disclosure">
              <summary>Enter start and end dates</summary>
              <div className="selection-range">
                <label>
                  From
                  <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
                </label>
                <label>
                  To
                  <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
                </label>
                <button
                  onClick={() => {
                    try {
                      select(dateRange(from, to));
                    } catch (e) {
                      setError((e as Error).message);
                    }
                  }}
                >
                  Select dates
                </button>
              </div>
              {error && <p role="alert">{error}</p>}
            </details>
            <button onClick={() => select(all)}>Whole month</button>
            <button onClick={() => select(all.filter(weekend))}>Weekends</button>
            <button onClick={() => select(all.filter((date) => !weekend(date)))}>Weekdays</button>
            <button onClick={() => select([])}>Deselect all</button>
            <h3>Quick assignment</h3>
            <button onClick={quickAssign}>Pick a shift and tap dates to apply it</button>
          </>
        )}
      </div>
    </Sheet>
  );
}
