'use client';
import { CalendarDays, Plus, MapPin, X, Copy, Layers, ChevronRight } from 'lucide-react';
import { entryTime } from './entryDisplay';
import { quickEntries } from '../../lib/quick-entries';
import { ShiftChip, fmt } from './primitives';
export default function DayDetails({
  date,
  roster,
  shift,
  events,
  shifts,
  writable,
  onAssign,
  onShift,
  onEvent,
  onQuickEntry,
  onCopy,
  onPaste,
  canPaste,
  onRepeat,
  onRotation,
  comparisons,
  onRoster,
}: any) {
  return (
    <>
      {comparisons.length > 1 && (
        <div className="day-roster-comparison">
          {comparisons.map((r: any) => (
            <button key={r.id} className={r.id === roster.id ? 'active' : ''} onClick={() => onRoster(r.id)}>
              <i style={{ background: r.color }} />
              <span>{r.name}</span>
              <strong>{r.shift ? r.shift.emoji + ' ' + r.shift.short : 'Unplanned'}</strong>
            </button>
          ))}
        </div>
      )}
      <div className="day-heading">
        <span className="eyebrow">{roster.name.toUpperCase()}</span>
        <h2>{fmt(date, { weekday: 'long' })}</h2>
        <p>{fmt(date, { month: 'long', day: 'numeric', year: 'numeric' })}</p>
      </div>
      {shift ? (
        <div className="shift-detail" style={{ '--shift': shift.color } as any}>
          <span className="big-emoji">{shift.emoji}</span>
          <div>
            <span className="eyebrow">Planned duty</span>
            <h3>{shift.name}</h3>
            <p>{shift.start ? shift.start + ' → ' + shift.end : 'Enjoy your time off'}</p>
            {shift.location && (
              <small>
                <MapPin size={13} />
                {shift.location}
              </small>
            )}
          </div>
          {writable && (
            <button aria-label="Remove shift" className="icon-button" onClick={() => onAssign('')}>
              <X size={18} />
            </button>
          )}
        </div>
      ) : (
        <div className="empty-day">
          <CalendarDays size={26} />
          <h3>No shift planned</h3>
          <p>
            {writable ? 'Choose a shift below or add an entry.' : 'No shift has been shared for this day.'}
          </p>
        </div>
      )}
      {writable && (
        <>
          {shift?.category === 'Leave' && (
            <p className="hint">
              Leave currently replaces the duty on this date. To show both, choose the original duty below,
              then add Leave under entries.
            </p>
          )}
          <div className="section-row">
            <h3>{shift ? 'Change shift' : 'Add a shift'}</h3>
            <button className="text-button" onClick={() => onShift()}>
              Custom shift
            </button>
          </div>
          <p className="hint">Changes apply to this day only. Your entries stay in place.</p>
          <div className="shift-palette">
            {shifts.map((sh: any) => (
              <button
                title={sh.category === 'Leave' ? 'Add leave while keeping the planned duty' : undefined}
                key={sh.id}
                onClick={() => onAssign(sh.id)}
              >
                <ShiftChip shift={sh} />
              </button>
            ))}
          </div>
        </>
      )}
      <div className="section-row">
        <h3>Leave, overtime & notes</h3>
        {writable && (
          <button className="text-button" aria-label="Add appointment or event" onClick={() => onEvent()}>
            <Plus size={18} />
            Add event
          </button>
        )}
      </div>
      {writable && onQuickEntry && (
        <div className="day-tools quick-entry-actions">
          {quickEntries.map((entry) => (
            <button key={entry.kind} onClick={() => onQuickEntry(entry.kind)}>
              <span aria-hidden="true">{entry.emoji}</span>
              {entry.label}
            </button>
          ))}
        </div>
      )}
      {events.length ? (
        events.map((event: any) => (
          <button className="event-row" key={event.id} onClick={() => onEvent(event)}>
            <span className="event-emoji">{event.emoji}</span>
            <div>
              <strong>{event.title}</strong>
              <small>
                {entryTime(event) || 'All day'}
                {event.private ? ' · Private' : ''}
              </small>
              {event.notes && <p className="day-note-preview">{event.notes}</p>}
            </div>
          </button>
        ))
      ) : (
        <p className="muted small">
          {writable
            ? 'Add overtime, leave, appointments or a private note to this day.'
            : 'No entries or notes shared for this day.'}
        </p>
      )}

      {writable && (
        <details className="disclosure">
          <summary>More options</summary>
          {onRotation && (
            <button className="settings-link" onClick={onRotation}>
              <Layers size={16} />
              <span>Change the repeating schedule from this day</span>
              <ChevronRight size={16} />
            </button>
          )}
          <div className="day-tools">
            {onRepeat && <button onClick={onRepeat}>Repeat this shift</button>}
            <button disabled={!shift} onClick={onCopy}>
              <Copy size={15} />
              Copy shift
            </button>
            <button disabled={!canPaste} onClick={onPaste}>
              Paste shift
            </button>
          </div>
        </details>
      )}
    </>
  );
}
