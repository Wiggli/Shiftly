'use client';
import { entryTime, overtimeFirst } from './entryDisplay';
import { durationLabel } from '../../lib/entry-duration';
import UpcomingRoster from './UpcomingRoster';
import { useState } from 'react';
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
  onEntry,
}: {
  onQuick?: (kind: 'overtime' | 'leave' | 'note', date: string) => void;
  onEntry?: (entry: Event) => void;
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
  const following = next?.active ? nextWorkingShift(s, next.end) : next;
  const progress = next?.active
    ? Math.min(100, Math.max(0, (100 * (instant - next.start)) / (next.end - next.start)))
    : 0;
  const remaining = next?.active ? Math.ceil((next.end - instant) / 60000) : 0;
  const [pickedStart, setPickedStart] = useState('');
  const entryDate = pickedStart === todayDate ? todayDate : today;
  const entries = overtimeFirst(eventsOn(s.events, entryDate));
  const upcoming: Array<{ entry: Event; date: string }> = [];
  if (s.events.length) {
    for (let i = 1; i <= 365 && upcoming.length < 5; i++) {
      const date = addDays(today, i);
      for (const entry of eventsOn(s.events, date)) {
        upcoming.push({ entry, date });
        if (upcoming.length === 5) break;
      }
    }
  }
  const openEntry = (entry: Event, date: string) =>
    onEntry && entry.date === date ? onEntry(entry) : open(date);
  return (
    <div className="today-view">
      <div className="today-feature">
        <div className="today-top">
          <span className="eyebrow">
            {next?.active ? 'ON SHIFT' : fmt(today, { weekday: 'long', day: 'numeric', month: 'long' })}
          </span>
          <button type="button" onClick={() => open(todayDate)}>
            View day
          </button>
        </div>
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
                ) : null}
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
          <h2>No shift planned today</h2>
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
          next?.active && <p>{fmt(today, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        )}
        {next?.active && (
          <div className="shift-progress">
            <progress value={progress} max={100} aria-label="Planned shift completed" />
            <span>{durationLabel(remaining)} left</span>
          </div>
        )}
        {onQuick && (
          <div className="today-entry-tools">
            {todayDate !== today && (
              <div className="night-dates" role="group" aria-label="Date for new entries">
                <span>Add to</span>
                <button
                  type="button"
                  aria-pressed={entryDate === todayDate}
                  onClick={() => setPickedStart(todayDate)}
                >
                  Shift start · {fmt(todayDate, { day: 'numeric', month: 'short' })}
                </button>
                <button type="button" aria-pressed={entryDate === today} onClick={() => setPickedStart('')}>
                  Today · {fmt(today, { day: 'numeric', month: 'short' })}
                </button>
              </div>
            )}
            <div className="today-actions" role="group" aria-label={'Add to ' + fmt(entryDate)}>
              <button onClick={() => onQuick('overtime', entryDate)}>Overtime</button>
              <button onClick={() => onQuick('leave', entryDate)}>Leave</button>
              <button onClick={() => onQuick('note', entryDate)}>Note</button>
            </div>
          </div>
        )}
      </div>
      <div className="today-side">
        <article>
          <span className="eyebrow">NEXT WORKING SHIFT</span>
          {following ? (
            <button className="event-row" onClick={() => open(following.date)}>
              <ShiftChip shift={following.shift} />
              <div>
                <strong>{fmt(following.date, { weekday: 'short', day: 'numeric', month: 'long' })}</strong>
                <small>{following.shift?.start + ' → ' + following.shift?.end}</small>
              </div>
            </button>
          ) : (
            <p>No upcoming working shift scheduled.</p>
          )}
        </article>
        {entries.length > 0 && (
          <article className="daily-entries">
            <h3 className="eyebrow">
              {entryDate === today ? 'Today’s entries' : 'Shift start · ' + fmt(entryDate)}
            </h3>
            {entries.map((e: Event) => (
              <button className="event-row" key={e.id} onClick={() => openEntry(e, entryDate)}>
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
          </article>
        )}
        <UpcomingRoster s={s} today={today} onOpen={open} />
        {upcoming.length > 0 && (
          <article>
            <span className="eyebrow">UPCOMING ENTRIES</span>
            {upcoming.map(({ entry: e, date }) => (
              <button className="event-row" key={e.id + '-' + date} onClick={() => openEntry(e, date)}>
                <span>{e.emoji}</span>
                <div>
                  <strong>{e.title === 'Daily note' ? e.cellLabel || e.notes || e.title : e.title}</strong>
                  <small>
                    {fmt(date)} · {entryTime(e) || 'All day'}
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
