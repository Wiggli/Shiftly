'use client';
import { entryTime, overtimeFirst } from './entryDisplay';
import { durationLabel } from '../../lib/entry-duration';
import UpcomingRoster from './UpcomingRoster';
import { MapPin } from 'lucide-react';
import {
  addDays,
  resolveShift,
  eventsOn,
  calendarDate,
  nextWorkingShift,
  type Event,
  type Snapshot,
} from '../../lib/engine';
import { ShiftChip, fmt } from './primitives';
export default function TodayView({
  s,
  instant,
  open,
  onQuick,
}: {
  onQuick?: (kind: 'overtime' | 'leave' | 'note') => void;
  s: Snapshot;
  instant: number;
  open: (date: string) => void;
}) {
  const today = calendarDate(instant, s.calendar.timezone),
    next = nextWorkingShift(s, instant),
    todayShift = next?.active ? next.shift : resolveShift(s, today),
    todayDate = next?.active ? next.date : today;
  const overnightDays =
    todayShift?.start && todayShift.end
      ? (todayShift.durationDays ?? (todayShift.end <= todayShift.start ? 1 : 0))
      : 0;
  const todayEntries = overtimeFirst(eventsOn(s.events, today)),
    following = next?.active ? nextWorkingShift(s, next.end) : next;
  const progress = next?.active
    ? Math.min(100, Math.max(0, (100 * (instant - next.start)) / (next.end - next.start)))
    : 0;
  const remaining = next?.active ? Math.ceil((next.end - instant) / 60000) : 0;
  const upcoming = Array.from({ length: 365 }, (_, i) => addDays(today, i + 1))
    .flatMap((date) => eventsOn(s.events, date).map((event: Event) => ({ ...event, date })))
    .slice(0, 5);
  return (
    <div className="today-view">
      <div className="today-feature">
        <span className="eyebrow">{next?.active ? 'ON SHIFT' : 'TODAY'}</span>
        {todayShift ? (
          <>
            <div className="today-duty-heading">
              <span className="today-emoji">{todayShift.emoji}</span>
              <div>
                <h2>{todayShift.name}</h2>
                {todayShift.start ? (
                  <p className="today-time">
                    {todayShift.start} → {todayShift.end}
                  </p>
                ) : (
                  <p>No working hours scheduled</p>
                )}
              </div>
            </div>
            {overnightDays > 0 && todayDate === today && (
              <span className="today-overnight">
                Ends{' '}
                {fmt(addDays(todayDate, overnightDays), { weekday: 'short', day: 'numeric', month: 'short' })}
              </span>
            )}
            {todayShift.location && (
              <span>
                <MapPin size={16} />
                {todayShift.location}
              </span>
            )}
          </>
        ) : (
          <>
            <h2>No shift planned today</h2>
            <p>Check another date on the calendar.</p>
          </>
        )}
        {todayDate !== today ? (
          <p className="today-started">
            Started {fmt(todayDate, { weekday: 'long', month: 'long', day: 'numeric' })} · Ends{' '}
            {calendarDate(next!.end, s.calendar.timezone) === today
              ? 'today'
              : fmt(calendarDate(next!.end, s.calendar.timezone))}{' '}
            at {todayShift?.end}
          </p>
        ) : (
          <p>{fmt(today, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        )}{' '}
        {next?.active && (
          <div className="shift-progress">
            <progress value={progress} max={100} aria-label="Planned shift completed" />
            <span>{durationLabel(remaining)} left</span>
          </div>
        )}
        {todayEntries.length > 0 && <h3 className="today-entry-heading">Today’s entries</h3>}
        {todayEntries.map((e: Event) => (
          <button className="event-row" key={e.id} onClick={() => open(today)}>
            <span>{e.emoji}</span>
            <div>
              <strong>{e.title === 'Daily note' ? e.cellLabel || e.notes || e.title : e.title}</strong>
              <small>
                {entryTime(e) || 'All day'}
                {e.private ? ' · Private' : ''}
              </small>
            </div>
          </button>
        ))}
        <button className="primary" onClick={() => open(todayDate)}>
          View day
        </button>
        {onQuick && (
          <div className="today-actions" role="group" aria-label="Add to today">
            <button onClick={() => onQuick('overtime')}>Overtime</button>
            <button onClick={() => onQuick('leave')}>Leave</button>
            <button onClick={() => onQuick('note')}>Note</button>
          </div>
        )}
      </div>
      <div className="today-side">
        <UpcomingRoster s={s} today={today} onOpen={open} />
        <article>
          <span className="eyebrow">NEXT WORKING SHIFT</span>
          {following ? (
            <button className="event-row" onClick={() => open(following.date)}>
              <ShiftChip shift={following.shift} />
              <div>
                <strong>{fmt(following.date)}</strong>
                <small>{following.shift?.start + ' → ' + following.shift?.end}</small>
              </div>
            </button>
          ) : (
            <p>No upcoming working shift scheduled.</p>
          )}
        </article>
        {upcoming.length > 0 && (
          <article>
            <span className="eyebrow">UPCOMING ENTRIES</span>
            {upcoming.map((e: Event) => (
              <button className="event-row" key={e.id + '-' + e.date} onClick={() => open(e.date)}>
                <span>{e.emoji}</span>
                <div>
                  <strong>{e.title === 'Daily note' ? e.cellLabel || e.notes || e.title : e.title}</strong>
                  <small>
                    {fmt(e.date)} · {entryTime(e) || 'All day'}
                  </small>
                </div>
              </button>
            ))}
          </article>
        )}
      </div>
    </div>
  );
}
