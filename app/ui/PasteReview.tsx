import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { addDays, type Snapshot } from '../../lib/engine';
import { type RosterBlock } from '../../lib/roster-edit';
import { copyLimit, pastePreview, repeatedBlock } from '../../lib/roster-planning';
import { Sheet, Field, fmt } from './primitives';

export default function PasteReview({
  snapshot,
  block,
  target,
  onClose,
  onSave,
  onRepeat,
  onPick,
  initialCopies = 1,
}: {
  snapshot: Snapshot;
  block: RosterBlock;
  target: string;
  onClose: () => void;
  initialCopies?: number;
  onPick?: (copies: number) => void;
  onSave: (start: string, keepExisting: boolean, copies: number) => Promise<boolean>;
  onRepeat: (start: string) => void;
}) {
  const [start, setStart] = useState(target);
  const [amount, setAmount] = useState(String(initialCopies));
  const [replace, setReplace] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const copies = Number(amount);
  const max = copyLimit(block);
  const label = (date: string) => fmt(date, { day: 'numeric', month: 'short', year: 'numeric' });
  let rows: ReturnType<typeof pastePreview> = [],
    warning = '';
  try {
    rows = pastePreview(snapshot, repeatedBlock(block, copies), start);
  } catch (e) {
    warning = (e as Error).message;
  }
  const occupied = rows.filter((r) => r.current).length;
  const key = rows.map((r) => r.date + ':' + (r.current?.id || '')).join('|');
  const keep = !!occupied && replace !== key;
  const count = keep ? rows.length - occupied : rows.length;
  const action = block.cut ? 'Move' : 'Paste';
  const continuous = block.entries.every((e, i) => e.offset === i);
  const next = addDays(block.end, 1);
  function resetApproval() {
    setReplace('');
    setError('');
  }
  function change(date: string) {
    setStart(date);
    resetApproval();
  }
  function quantity(value: string) {
    setAmount(value);
    resetApproval();
  }
  return (
    <Sheet title={action + ' shifts'} onClose={onClose} backDisabled={busy}>
      <fieldset className="shift-editor-fields copy-review" disabled={busy}>
        <div className="copy-source">
          <strong>
            {block.entries.length} {block.entries.length === 1 ? 'day' : 'days'} selected
          </strong>
          <span>
            {label(block.start)}
            {block.start !== block.end && ' – ' + label(block.end)}
          </span>
        </div>
        {!block.cut && (
          <div className="copy-quantity">
            <label htmlFor="copy-count">Number of copies</label>
            <div>
              <button
                type="button"
                aria-label="One fewer copy"
                disabled={copies <= 1}
                onClick={() => quantity(String(Math.min(copies - 1, max)))}
              >
                <Minus size={18} />
              </button>
              <input
                id="copy-count"
                type="number"
                inputMode="numeric"
                min="1"
                max={max}
                step="1"
                value={amount}
                onFocus={(e) => e.target.select()}
                onChange={(e) => quantity(e.target.value)}
              />
              <button
                type="button"
                aria-label="One more copy"
                disabled={copies >= max}
                onClick={() => quantity(String(Math.max(1, copies + 1)))}
              >
                <Plus size={18} />
              </button>
            </div>
          </div>
        )}
        <Field label="First destination date">
          <input type="date" value={start} onChange={(e) => change(e.target.value)} />
        </Field>
        <div className="copy-dates">
          {start !== next && (
            <button type="button" onClick={() => change(next)}>
              After selection
            </button>
          )}
          {addDays(block.start, 7) > next && (
            <button type="button" onClick={() => change(addDays(block.start, 7))}>
              Next week
            </button>
          )}
          {onPick && (
            <button
              type="button"
              disabled={!Number.isInteger(copies) || copies < 1 || copies > max}
              onClick={() => onPick(copies)}
            >
              Pick on calendar
            </button>
          )}
        </div>
        {rows.length > 0 && (
          <div className="copy-result" role="status">
            <strong>
              {label(start)}
              {rows.length > 1 && ' – ' + label(rows[rows.length - 1].date)}
            </strong>
            <span>
              {block.cut ? 'Move' : copies + (copies === 1 ? ' copy' : ' copies')} · {rows.length}{' '}
              {rows.length === 1 ? 'date' : 'dates'}
              {keep ? ' · ' + occupied + ' protected' : ''}
            </span>
          </div>
        )}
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
        <p className="copy-hint">
          {block.cut ? 'Moving clears the original duties. ' : ''}Overtime, leave entries and notes stay on
          their dates.
        </p>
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
              if (!(await onSave(start, keep, copies)))
                setError('Nothing saved. Check your dates and try again.');
            } catch (e) {
              setError((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy
            ? 'Saving…'
            : !count || (block.cut && keep)
              ? 'Choose another date or replace shifts'
              : action + ' ' + count + (count === 1 ? ' date' : ' dates')}
        </button>
        {rows.length > 0 && (
          <details className="disclosure">
            <summary>Review each date</summary>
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
          </details>
        )}
        {!block.cut && continuous && copies === 1 && (
          <button className="text-button full" disabled={!!warning} onClick={() => onRepeat(start)}>
            Repeat as a pattern
          </button>
        )}
      </fieldset>
    </Sheet>
  );
}
