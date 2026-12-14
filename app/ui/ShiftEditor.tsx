'use client';
import { useState } from 'react';
import EmojiInput from './EmojiInput';
import { Copy, Check, Moon, Trash2, RotateCcw } from 'lucide-react';
import { Shift, defaults } from '../../lib/engine';
import { Sheet, Field, ShiftChip, uid, fmt } from './primitives';
export default function ShiftEditor({
  value,
  onSave,
  onClose,
  onBack,
  writable,
  allowManagement = true,
  assignDate,
  existingName,
}: any) {
  const [shift, setShift] = useState<Shift>(
      value || { ...defaults[0], id: uid(), name: '', short: '', emoji: '☀️' }
    ),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [abbreviationEdited, setAbbreviationEdited] = useState(!!value);
  const [apply, setApply] = useState(!!assignDate && !existingName);
  const update = (u: Partial<Shift>) => setShift({ ...shift, ...u });
  async function save(copy = false) {
    if (!shift.name.trim() || !shift.short.trim()) {
      setError('Enter a shift name and abbreviation.');
      return;
    }
    if (!!shift.start !== !!shift.end) {
      setError('Enter both the start and end times.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const saved = await onSave(
        copy ? { ...shift, id: uid(), name: shift.name.slice(0, 55) + ' copy', archived: false } : shift,
        apply
      );
      if (saved === false) throw Error('The shift could not be saved. Your changes are still here.');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function archive() {
    if (!value || busy) return;
    if (
      !value.archived &&
      !confirm(
        'Remove ' +
          value.name +
          ' from the shift choices? Existing roster dates and patterns keep their shift, and you can restore it from Deleted shifts.'
      )
    )
      return;
    setBusy(true);
    setError('');
    try {
      if ((await onSave({ ...value, archived: !value.archived })) === false)
        throw Error('The change could not be saved. Please try again.');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Sheet
      title={!writable ? 'Shift details' : value ? 'Edit shift' : 'Create a shift'}
      onClose={onClose}
      onBack={onBack}
      backDisabled={busy}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (writable && !busy) void save();
        }}
      >
        <div className="editor-preview">
          <span className="eyebrow">CALENDAR PREVIEW</span>
          <div className="preview-cell">
            <span>{assignDate ? Number(assignDate.slice(-2)) : 17}</span>
            <ShiftChip
              shift={{ ...shift, name: shift.name || 'Your shift', short: shift.short || 'D' }}
              compact
            />
            {shift.start && (
              <small>
                {shift.start}–{shift.end}
              </small>
            )}
          </div>
        </div>
        {!writable && (
          <p className="hint">
            This shift type is read-only with your current access. You can create a new type for your roster.
          </p>
        )}
        <fieldset disabled={!writable || busy} className="shift-editor-fields">
          {!value && (
            <div className="cycle-options" role="group" aria-label="Shift starting points">
              {defaults.slice(0, 3).map((preset) => (
                <button
                  type="button"
                  key={preset.id}
                  onClick={() => {
                    const { start, end, category, emoji, color, textColor } = preset;
                    update({
                      start,
                      end,
                      category,
                      emoji,
                      color,
                      textColor,
                      durationDays: undefined,
                      ...(!shift.name.trim() || defaults.some((d) => d.name === shift.name)
                        ? { name: preset.name, ...(!abbreviationEdited ? { short: preset.short } : {}) }
                        : {}),
                    });
                    setError('');
                  }}
                >
                  {preset.name}{' '}
                  {preset.start && (
                    <small>
                      {preset.start}–{preset.end}
                    </small>
                  )}
                </button>
              ))}
            </div>
          )}
          <div className="shift-name-fields">
            <div>
              <Field label="Shift name">
                <input
                  required
                  maxLength={60}
                  value={shift.name}
                  onChange={(e) =>
                    update({
                      name: e.target.value,
                      ...(!abbreviationEdited
                        ? {
                            short: e.target.value
                              .trim()
                              .split(/\s+/)
                              .map((word) => word[0] || '')
                              .join('')
                              .toUpperCase()
                              .slice(0, 5),
                          }
                        : {}),
                    })
                  }
                  placeholder="Night"
                />
              </Field>
            </div>
            <Field label="Abbreviation">
              <input
                required
                maxLength={5}
                value={shift.short}
                onChange={(e) => {
                  setAbbreviationEdited(true);
                  update({ short: e.target.value });
                }}
                placeholder="N"
              />
            </Field>
          </div>
          {assignDate && (
            <label className="paste-replace">
              <input type="checkbox" checked={apply} onChange={(e) => setApply(e.target.checked)} />
              {shift.category === 'Leave'
                ? 'Add leave on '
                : existingName
                  ? 'Replace ' + existingName + ' on '
                  : 'Assign to '}
              {fmt(assignDate, { day: 'numeric', month: 'short', year: 'numeric' })}
            </label>
          )}
          {['Work', 'Training', 'Other'].includes(shift.category) && (
            <div className="two-col">
              <Field label="Starts">
                <input
                  type="time"
                  value={shift.start}
                  onChange={(e) => update({ start: e.target.value, durationDays: undefined })}
                />
              </Field>
              <Field label="Ends">
                <input
                  type="time"
                  value={shift.end}
                  onChange={(e) => update({ end: e.target.value, durationDays: undefined })}
                />
              </Field>
            </div>
          )}
          {shift.start && shift.end && (shift.durationDays ?? (shift.end <= shift.start ? 1 : 0)) > 0 && (
            <p className="hint">
              <Moon size={15} />
              Ends {(shift.durationDays ?? 1) === 1 ? 'the next day' : shift.durationDays + ' days later'}
            </p>
          )}
          <Field label="Kind of day">
            <select
              value={shift.category}
              onChange={(e) =>
                update({
                  category: e.target.value,
                  ...(!['Work', 'Training'].includes(e.target.value)
                    ? { start: '', end: '', durationDays: undefined }
                    : { start: shift.start || '07:00', end: shift.end || '19:00' }),
                })
              }
            >
              {['Work', 'Off', 'Leave', 'Sick', 'Training', 'Other'].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Colour">
            <input type="color" value={shift.color} onChange={(e) => update({ color: e.target.value })} />
          </Field>
          <div className="colour-palette">
            {['#e66a5e', '#6478d8', '#398a71', '#a262c9', '#e4a237', '#346daf', '#e7ebf2', '#c45782'].map(
              (c) => (
                <button
                  type="button"
                  aria-label={'Choose ' + c}
                  aria-pressed={shift.color === c}
                  key={c}
                  style={{ background: c }}
                  onClick={() => update({ color: c })}
                >
                  {shift.color === c && <Check size={17} />}
                </button>
              )
            )}
          </div>
          <details className="disclosure">
            <summary>More shift options</summary>
            <h3 className="editor-section-title">Label &amp; appearance</h3>
            <EmojiInput
              label="Emoji"
              value={shift.emoji}
              onChange={(emoji) => update({ emoji })}
              disabled={!writable}
            />
            <div className="two-col">
              <Field label="Text colour">
                <input
                  type="color"
                  value={shift.textColor}
                  onChange={(e) => update({ textColor: e.target.value })}
                />
              </Field>
              <Field label="Cell style">
                <select value={shift.style || 'solid'} onChange={(e) => update({ style: e.target.value })}>
                  <option value="solid">Solid colour</option>
                  <option value="soft">Soft colour</option>
                  <option value="outline">Outline</option>
                </select>
              </Field>
            </div>
            <Field label="Label size">
              <select value={shift.fontSize || 14} onChange={(e) => update({ fontSize: +e.target.value })}>
                <option value={12}>Small</option>
                <option value={14}>Standard</option>
                <option value={16}>Large</option>
                <option value={18}>Extra large</option>
              </select>
            </Field>
            <Field label="Opacity">
              <input
                type="range"
                min="0.2"
                max="1"
                step="0.1"
                value={shift.opacity || 1}
                onChange={(e) => update({ opacity: +e.target.value })}
              />
            </Field>
            <h3 className="editor-section-title">Breaks, location &amp; shift duration</h3>
            {!['Work', 'Training', 'Other'].includes(shift.category) && (
              <div className="two-col">
                <Field label="Optional start time">
                  <input
                    type="time"
                    value={shift.start}
                    onChange={(e) => update({ start: e.target.value, durationDays: undefined })}
                  />
                </Field>
                <Field label="Optional end time">
                  <input
                    type="time"
                    value={shift.end}
                    onChange={(e) => update({ end: e.target.value, durationDays: undefined })}
                  />
                </Field>
              </div>
            )}
            <Field label="Ends after this many days">
              <input
                type="number"
                min="0"
                max="14"
                value={shift.durationDays ?? (shift.start && shift.end && shift.end <= shift.start ? 1 : 0)}
                onChange={(e) => update({ durationDays: +e.target.value })}
              />
            </Field>
            <Field label="Break, minutes">
              <input
                type="number"
                min="0"
                max="720"
                value={shift.breakMinutes}
                onChange={(e) => update({ breakMinutes: +e.target.value })}
              />
            </Field>
            <label className="toggle-row">
              <span>Paid break</span>
              <input
                type="checkbox"
                checked={shift.paidBreak}
                onChange={(e) => update({ paidBreak: e.target.checked })}
              />
            </label>
            <Field label="Location">
              <input
                maxLength={300}
                value={shift.location}
                onChange={(e) => update({ location: e.target.value })}
                placeholder="Main Operating Theatre"
              />
            </Field>
            <h3 className="editor-section-title">Reminder preference &amp; estimated pay</h3>
            <Field label="Reminder preference">
              <select
                value={shift.reminder ?? -1}
                onChange={(e) => update({ reminder: +e.target.value === -1 ? undefined : +e.target.value })}
              >
                <option value={-1}>None</option>
                {[0, 5, 15, 30, 60, 120, 1440].map((n) => (
                  <option key={n} value={n}>
                    {n === 0 ? 'At start' : n === 1440 ? '1 day before' : n + ' minutes before'}
                  </option>
                ))}
              </select>
            </Field>
            <p className="hint">Preferences are saved, but closed-app push delivery is not yet enabled.</p>
            <Field label="Hourly pay, optional">
              <input
                type="number"
                min="0"
                max="10000"
                step="0.01"
                value={shift.rate}
                onChange={(e) => update({ rate: +e.target.value })}
              />
            </Field>
            <p className="hint">Pay calculations are estimates, with unpaid breaks deducted.</p>
            <div className="shift-management-actions">
              {allowManagement && writable && value && (
                <button
                  type="button"
                  disabled={busy}
                  className={value.archived ? 'quiet-button' : 'danger-button'}
                  onClick={() => void archive()}
                >
                  {value.archived ? <RotateCcw size={16} /> : <Trash2 size={16} />}{' '}
                  {value.archived ? 'Restore shift' : 'Delete shift'}
                </button>
              )}
              {allowManagement && writable && value && (
                <button
                  type="button"
                  disabled={busy}
                  className="quiet-button"
                  onClick={() => void save(true)}
                >
                  <Copy size={16} />
                  Duplicate
                </button>
              )}
            </div>{' '}
          </details>
        </fieldset>
        {error && (
          <p role="alert" className="danger">
            {error}
          </p>
        )}
        {writable && (
          <div className="form-actions">
            <button className="primary" disabled={busy}>
              {busy ? 'Saving…' : apply ? 'Save and assign' : 'Save shift'}
            </button>
          </div>
        )}
        {allowManagement && value && (
          <p className="hint">
            Deleting removes this type from new shift choices. Existing dates and patterns remain intact, and
            Deleted shifts lets you restore it.
          </p>
        )}
      </form>
    </Sheet>
  );
}
