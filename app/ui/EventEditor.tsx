'use client';
import { useState } from 'react';
import TimeFeedback from './TimeFeedback';
import EmojiInput from './EmojiInput';
import { Trash2 } from 'lucide-react';
import { Event } from '../../lib/engine';
import { Sheet, Field, uid } from './primitives';
export default function EventEditor({
  value,
  date,
  timezone,
  plannedShift,
  onClose,
  onSave,
  onDelete,
  writable,
  identity,
  shared,
}: any) {
  const [event, setEvent] = useState<Event>(
    value
      ? { ...value, id: value.id || uid(), entryType: value.entryType || 'custom' }
      : {
          id: uid(),
          date,
          title: '',
          emoji: '🚗',
          time: '10:00',
          notes: '',
          private: !shared,
          notesPrivate: true,
          entryType: 'custom',
          reminders: [],
        }
  );
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const otherAuthor = !!value?.author && value.author !== identity?.id,
    otherPrivateNotes = !!value?.notesPrivate && otherAuthor;
  const update = (u: any) => setEvent({ ...event, ...u });
  return (
    <Sheet
      title={
        !writable
          ? 'Entry details'
          : value?.id && !value?._draft
            ? 'Edit event'
            : value?.entryType && value.entryType !== 'custom'
              ? 'Add ' +
                ({ overtime: 'overtime', leave: 'leave', appointment: 'an appointment' } as any)[
                  value.entryType
                ]
              : 'Add an event or note'
      }
      onClose={onClose}
      backDisabled={busy}
    >
      <p className="hint">
        This entry is added below your planned duty and does not replace it.{' '}
        {plannedShift
          ? `Your ${plannedShift.name} duty stays visible.`
          : 'Any duty you add later will appear alongside it.'}{' '}
        Entries annotate the schedule; they do not change scheduled-hours totals.
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!writable || busy) return;
          setBusy(true);
          setError('');
          try {
            if ((await onSave(event)) === false)
              setError('Your entry could not be saved. Your text is still here so you can try again.');
          } catch (e: any) {
            setError(e.message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <fieldset className="shift-editor-fields" disabled={!writable || busy}>
          <Field label="Title">
            <input
              required
              value={event.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Car service"
              maxLength={120}
            />
          </Field>
          <div className="two-col">
            <Field label="Date">
              <input
                required
                type="date"
                value={event.date}
                onChange={(e) => update({ date: e.target.value })}
              />
            </Field>
            <Field label="Start time">
              <input
                type="time"
                value={event.time}
                onChange={(e) =>
                  update({ time: e.target.value, endTime: e.target.value ? event.endTime || '' : '' })
                }
              />
            </Field>
          </div>
          <Field label="End time, optional">
            <input
              type="time"
              value={event.endTime || ''}
              disabled={!event.time}
              onChange={(e) => update({ endTime: e.target.value || undefined })}
            />
          </Field>
          {event.time && event.endTime ? (
            <TimeFeedback event={event} timezone={timezone} />
          ) : (
            <p className="hint">For overnight entries, choose the finish time on the following day.</p>
          )}
          <Field label="Notes">
            <textarea
              disabled={otherPrivateNotes}
              rows={4}
              value={event.notes}
              onChange={(e) => update({ notes: e.target.value })}
              placeholder="Anything you want to remember"
            />
          </Field>
          {otherPrivateNotes && (
            <p className="hint">
              These notes are private to their author. You can change the rest of the shared entry.
            </p>
          )}
          <details className="disclosure">
            <summary>More options · privacy, repeats &amp; appearance</summary>
            <EmojiInput
              label="Emoji marker"
              value={event.emoji}
              onChange={(emoji) => update({ emoji })}
              disabled={!writable}
            />
            <div className="emoji-palette">
              {['🚗', '🏥', '🎂', '✈️', '💊', '💰', '🏋️', '📚', '❤️', '🏠', '🦷', '✂️', '📝'].map((x) => (
                <button
                  type="button"
                  key={x}
                  aria-label={'Use ' + x + ' marker'}
                  aria-pressed={event.emoji === x}
                  onClick={() => update({ emoji: x })}
                >
                  {x}
                </button>
              ))}
            </div>
            <Field label="Who can see this entry?">
              <select
                value={event.private ? 'private' : 'shared'}
                onChange={(e) => update({ private: e.target.value === 'private' })}
              >
                <option value="private">{otherAuthor ? 'Only the author' : 'Only me'}</option>
                <option value="shared">People with access to this schedule</option>
              </select>
            </Field>
            <p className="hint">
              {event.private
                ? otherAuthor
                  ? 'This entry is visible only to its author.'
                  : 'This entry is visible only to you.'
                : 'People with access can see this entry, and editors can change it.'}
            </p>
            <Field label="Who can read the notes?">
              <select
                disabled={otherPrivateNotes}
                value={event.notesPrivate ? 'private' : 'shared'}
                onChange={(e) => update({ notesPrivate: e.target.value === 'private' })}
              >
                <option value="private">{otherAuthor ? 'Only the author' : 'Only me'}</option>
                <option value="shared">People with access, when the entry is shared</option>
              </select>
            </Field>
            <Field label="Short calendar label, optional">
              <input
                value={event.cellLabel || ''}
                maxLength={60}
                onChange={(e) => update({ cellLabel: e.target.value })}
                placeholder="Overtime night"
              />
            </Field>
            <p className="hint">Leave this empty to use the title in the calendar cell.</p>
            <div className="two-col">
              <Field label="Repeats">
                <select
                  value={event.recurrence || 'none'}
                  onChange={(e) => update({ recurrence: e.target.value })}
                >
                  {['none', 'daily', 'weekly', 'monthly', 'yearly'].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </Field>
              <Field label="Until, optional">
                <input
                  type="date"
                  value={event.until || ''}
                  onChange={(e) => update({ until: e.target.value })}
                />
              </Field>
            </div>
            <h3 className="small">Location, link &amp; reminder preference</h3>
            <Field label="Location">
              <input value={event.location || ''} onChange={(e) => update({ location: e.target.value })} />
            </Field>
            <Field label="Link">
              <input
                type="url"
                value={event.url || ''}
                onChange={(e) => update({ url: e.target.value })}
                placeholder="https://"
              />
            </Field>
            <Field label="Reminder preference">
              <select
                value={event.reminders[0] ?? -1}
                onChange={(e) => update({ reminders: +e.target.value === -1 ? [] : [+e.target.value] })}
              >
                <option value={-1}>None</option>
                {[0, 5, 15, 30, 60, 120, 1440].map((n) => (
                  <option key={n} value={n}>
                    {n === 0 ? 'At start' : n + ' minutes before'}
                  </option>
                ))}
              </select>
            </Field>
            <p className="hint">
              Reminder preferences are saved; closed-app push delivery is not yet enabled.
            </p>
          </details>
        </fieldset>
        {error && (
          <p role="alert" className="danger">
            {error}
          </p>
        )}
        {writable && (
          <div className="form-actions">
            {value?.id && !value?._draft && (
              <button
                type="button"
                className="danger-button"
                disabled={busy}
                onClick={async () => {
                  if (busy) return;
                  setBusy(true);
                  setError('');
                  try {
                    if ((await onDelete(value.id)) === false)
                      setError('Your entry could not be deleted. Please try again.');
                  } catch (e: any) {
                    setError(e.message);
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <Trash2 size={16} />
                Delete
              </button>
            )}
            <button className="primary" disabled={busy}>
              {busy ? 'Saving…' : value?.entryType ? 'Save entry' : 'Save event'}
            </button>
          </div>
        )}
      </form>
    </Sheet>
  );
}
