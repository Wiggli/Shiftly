import type { Event } from '../../lib/engine';

import { entryTime, isOvertime, describeEntry } from './entryDisplay';

function cellLabel(event: Event, compact: boolean) {
  const custom = event.cellLabel?.trim();
  if (custom) return custom;
  if (event.entryType === 'leave' && event.title === 'Annual leave') return 'Leave';
  if (event.title === 'Daily note' && event.notes?.trim()) return compact ? 'Note' : event.notes.trim();
  return isOvertime(event) ? event.title.replace(/^Overtime(?=\s|$)/i, 'OT') : event.title;
}

// Events supplied here already belong to the active roster and are filtered
// by the account's access. Never fetch or join private notes in the cell.
export default function CellEntries({
  events,
  iconsOnly = false,
  compact = false,
  monthOT,
}: {
  events: Event[];
  monthOT?: Event;
  iconsOnly?: boolean;
  compact?: boolean;
}) {
  if (!events.length) return null;
  const shown = compact && events.length > 2 ? 1 : 2;
  if (iconsOnly)
    return (
      <div className="cell-events">
        {events.slice(0, 3).map((event) => (
          <span key={event.id} title={event.title}>
            {event.emoji || '📝'}
          </span>
        ))}
        {events.length > 3 && <small>+{events.length - 3}</small>}
      </div>
    );
  if (monthOT) {
    const { time, endTime, cellLabel } = monthOT;
    const wholeHours = time?.endsWith(':00') && endTime?.endsWith(':00') && time !== endTime;
    const range = wholeHours && endTime ? time.slice(0, 2) + '–' + endTime.slice(0, 2) : time;
    const extra = events.length - 1;
    return (
      <div className="month-overtime" title={events.map(describeEntry).join(' · ')}>
        {range && (
          <span>
            {range}
            {!wholeHours && endTime && <span className="ot-end">{endTime}</span>}
          </span>
        )}
        {extra > 0 ? (
          <small className="entry-count">+{extra}</small>
        ) : (
          cellLabel && <small>{cellLabel}</small>
        )}
      </div>
    );
  }
  return (
    <div className="cell-entries">
      {events.slice(0, shown).map((event) => {
        if (compact && isOvertime(event))
          return (
            <div className="cell-entry" data-overtime="true" key={event.id} title={describeEntry(event)}>
              <strong>OT</strong> {entryTime(event)} {event.cellLabel}
            </div>
          );
        const label = cellLabel(event, compact);
        return (
          <div
            className={'cell-entry' + (event.entryType === 'leave' ? ' cell-entry-leave' : '')}
            key={event.id}
            title={[event.time, event.title === 'Daily note' ? label : event.title].filter(Boolean).join(' ')}
          >
            <span className="cell-entry-text">
              {event.time && <b className="cell-entry-time">{event.time}</b>}
              {label}
            </span>
          </div>
        );
      })}
      {events.length > shown && <small className="cell-entry-more">+{events.length - shown} more</small>}
    </div>
  );
}
