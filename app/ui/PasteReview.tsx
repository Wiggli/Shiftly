import { useState } from 'react';
import { addDays, type Snapshot } from '../../lib/engine';
import { type RosterBlock } from '../../lib/roster-edit';
import { pastePreview } from '../../lib/roster-planning';
import { Sheet, Field, fmt } from './primitives';

export default function PasteReview({
  snapshot,
  block,
  target,
  onClose,
  onSave,
  onRepeat,
}: {
  snapshot: Snapshot;
  block: RosterBlock;
  target: string;
  onClose: () => void;
  onSave: (start: string, keepExisting: boolean) => Promise<boolean>;
  onRepeat: (start: string) => void;
}) {
  const [start, setStart] = useState(target),
    [replace, setReplace] = useState(''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const label = (date: string) => fmt(date, { day: 'numeric', month: 'short', year: 'numeric' });
  let rows: ReturnType<typeof pastePreview> = [],
    warning = '';
  try {
    rows = pastePreview(snapshot, block, start);
  } catch (e) {
    warning = (e as Error).message;
  }
  const occupied = rows.filter((r) => r.current).length;
  const key = rows.map((r) => r.date + ':' + (r.current?.id || '')).join('|');
  const keep = !!occupied && replace !== key;
  const count = keep ? rows.length - occupied : rows.length;
  const action = block.cut ? 'Move' : 'Paste';
  const continuous = block.entries.every((e, i) => e.offset === i);
  function change(date: string) {
    setStart(date);
    setReplace('');
    setError('');
  }
  return (
    <Sheet title={action + ' shifts'} onClose={onClose} backDisabled={busy}>
      <p className="hint">
        {rows.length || block.entries.length} dates copied from {label(block.start)}. Overtime, leave entries
        and notes stay where they are.
      </p>
      <fieldset className="shift-editor-fields" disabled={busy}>
        <Field label="First destination date">
          <input type="date" value={start} onChange={(e) => change(e.target.value)} />
        </Field>
        <div className="cycle-options">
          {[
            [addDays(block.end, 1), 'After selection'],
            [addDays(block.start, 7), 'Next week'],
          ]
            .filter(([d], i) => i === 0 || d !== addDays(block.end, 1))
            .map(([d, title]) => (
              <button type="button" key={title} aria-pressed={d === start} onClick={() => change(d)}>
                {title}
              </button>
            ))}
        </div>
        {occupied > 0 && (
          <label className="paste-replace">
            <input
              type="checkbox"
              checked={!keep}
              onChange={(e) => setReplace(e.target.checked ? key : '')}
            />
            Replace {occupied} existing {occupied === 1 ? 'shift' : 'shifts'}
          </label>
        )}
        <div className="paste-rows">
          {rows.map((r) => (
            <div key={r.date}>
              <span>{label(r.date)}</span>
              <strong>
                {r.current && keep ? (
                  <>
                    Keep {r.current.name}
                    <small>Copied · {r.incoming?.name || 'Blank'}</small>
                  </>
                ) : (
                  (r.current ? r.current.name + ' → ' : '') + (r.incoming?.name || 'Clear shift')
                )}
              </strong>
            </div>
          ))}
        </div>
        {block.cut && (
          <p className="hint">
            Moving clears the original duties. All destinations must be available or approved for replacement.
          </p>
        )}
        {(warning || error) && (
          <p role="alert" className="danger">
            {warning || error}
          </p>
        )}
        <button
          className="primary full"
          disabled={!count || !!warning || (block.cut && keep)}
          onClick={async () => {
            setBusy(true);
            try {
              if (!(await onSave(start, keep))) setError('Nothing saved. Check your dates and try again.');
            } catch (e) {
              setError((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy
            ? 'Saving…'
            : !count
              ? 'Choose another date or replace shifts'
              : action + ' ' + count + (count === 1 ? ' date' : ' dates')}
        </button>
        {!block.cut && continuous && (
          <button className="text-button full" disabled={!!warning} onClick={() => onRepeat(start)}>
            Repeat as a pattern
          </button>
        )}
      </fieldset>
    </Sheet>
  );
}
