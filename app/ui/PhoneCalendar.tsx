'use client';
import '../week-polish.css';
import { entryTime, isOvertime, overtimeFirst } from './entryDisplay';
import {
  Timer,
  Leaf,
  StickyNote,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Paintbrush,
  Pencil,
  CalendarRange,
  CheckSquare,
  Check,
  ClipboardPaste,
  Undo2,
  Trash2,
  ChartNoAxesColumn,
  Heart,
  Plus,
} from 'lucide-react';
import type { Event, Shift } from '../../lib/engine';
import { fmt, ShiftChip, Sheet } from './primitives';
import { AccountAvatar } from './AccountPanel';

export function PhoneCalendarHeader({
  roster,
  month,
  view,
  weekDates,
  onMonth,
  onMove,
  onToday,
  onRoster,
  onMenu,
  status,
  identity,
  onAccount,
  attention,
  onStatus,
  target,
}: any) {
  const first = weekDates?.[0],
    last = weekDates?.[6];
  const weekTitle =
    first && last
      ? first.slice(0, 7) === last.slice(0, 7)
        ? Number(first.slice(8)) + '–' + Number(last.slice(8)) + ' ' + fmt(last, { month: 'short' })
        : Number(first.slice(8)) +
          ' ' +
          fmt(first, { month: 'short' }) +
          '–' +
          Number(last.slice(8)) +
          ' ' +
          fmt(last, { month: 'short' })
      : '';
  return (
    <>
      <header className="phone-calendar-header">
        <button
          type="button"
          className="phone-profile-button"
          aria-label={identity ? 'Open account for ' + identity.name : 'Account and sign in'}
          onClick={onAccount}
        >
          <AccountAvatar identity={identity} />
        </button>
        <div className="phone-roster-group">
          <button type="button" className="phone-roster" onClick={onRoster}>
            <span className="phone-roster-copy">
              <strong>
                <span>{roster.name}</span>
                <ChevronDown size={13} />
              </strong>
            </span>
          </button>
          <button
            type="button"
            className={'phone-sync-status' + (attention ? ' attention' : '')}
            aria-label={'App status: ' + status}
            onClick={onStatus}
          >
            <span role="status">
              {target?.shared
                ? [target.permission + ' · Shared with you', target.detail, attention ? status : '']
                    .filter(Boolean)
                    .join(' · ')
                : status}
            </span>
            {attention && <ChevronRight size={12} />}
          </button>
        </div>
        <button type="button" className="icon-button" aria-label="Calendar menu" onClick={onMenu}>
          <MoreHorizontal size={23} />
        </button>
      </header>
      <div className="phone-month-bar">
        <h1>
          <label className="phone-month-picker">
            <span>
              <span className="phone-month-name">
                {view === 'Week' ? weekTitle : fmt(month + '-01', { month: 'long' })}
              </span>
              <small>
                {view === 'Week' && first && last && first.slice(0, 4) !== last.slice(0, 4)
                  ? first.slice(0, 4) + '–' + last.slice(2, 4)
                  : month.slice(0, 4)}
              </small>
              <ChevronDown size={13} />
            </span>
            <input
              aria-label="Jump to month"
              type="month"
              value={month}
              onChange={(e) => {
                if (e.target.value) onMonth(e.target.value);
              }}
            />
          </label>
        </h1>
        <button
          type="button"
          className="icon-button"
          aria-label={view === 'Week' ? 'Previous week' : 'Previous month'}
          onClick={() => onMove(-1)}
        >
          <ChevronLeft size={22} />
        </button>
        <button type="button" className="phone-today" onClick={onToday}>
          Today
        </button>
        <button
          type="button"
          className="icon-button"
          aria-label={view === 'Week' ? 'Next week' : 'Next month'}
          onClick={() => onMove(1)}
        >
          <ChevronRight size={22} />
        </button>
      </div>
    </>
  );
}
export function PhoneDayPeek({
  date,
  shift,
  events,
  writable,
  onOpen,
  onQuick,
  needsSetup,
  onSetup,
}: {
  needsSetup?: boolean;
  onSetup?: () => void;
  date: string;
  shift?: Shift;
  events: Event[];
  writable: boolean;
  onOpen: () => void;
  onQuick: (kind: 'overtime' | 'leave' | 'note') => void;
}) {
  const ordered = overtimeFirst(events);
  const text = ordered
    .map((event) =>
      event.title === 'Daily note'
        ? event.notes || 'Note'
        : [
            isOvertime(event)
              ? ['OT', entryTime(event), event.title === 'Overtime' ? '' : event.title]
                  .filter(Boolean)
                  .join(' ')
              : [event.title, entryTime(event)].filter(Boolean).join(' '),
            event.notes && event.notes.trim() !== event.title.trim() ? event.notes : '',
          ]
            .filter(Boolean)
            .join(': ')
    )
    .join(' · ');
  if (needsSetup && writable)
    return (
      <section className="phone-day-peek schedule-empty-peek" aria-label="Schedule setup">
        <div>
          <strong>No schedule yet</strong>
          <p>Put your usual shifts on the calendar.</p>
        </div>
        <button className="primary" onClick={onSetup}>
          Set up my schedule
        </button>
      </section>
    );
  return (
    <section className="phone-day-peek" aria-label="Selected date preview">
      <div className="phone-peek-heading">
        <button type="button" onClick={onOpen} aria-label="Open selected date details">
          <strong>{fmt(date, { weekday: 'short', day: 'numeric', month: 'short' })}</strong>
          <span className="phone-peek-duty">
            <span>
              {shift ? (
                <>
                  {shift.name}
                  {writable && <span className="change-duty-label"> · Change shift</span>}
                </>
              ) : writable ? (
                'Add a shift'
              ) : (
                'No shift planned'
              )}
            </span>
            <ChevronDown size={13} />
          </span>
        </button>
        {writable && (
          <div className="phone-peek-actions">
            <button type="button" aria-label="Add overtime" onClick={() => onQuick('overtime')}>
              <Timer size={17} />
              OT
            </button>
            <button type="button" aria-label="Add leave" onClick={() => onQuick('leave')}>
              <Leaf size={17} />
              Leave
            </button>
            <button type="button" aria-label="Add note" onClick={() => onQuick('note')}>
              <StickyNote size={17} />
              Note
            </button>
          </div>
        )}
      </div>
      <button
        type="button"
        className="phone-peek-notes-button"
        aria-label="Read full entries and notes for selected date"
        onClick={onOpen}
      >
        <span className={text ? 'phone-peek-notes' : 'phone-peek-hint'}>
          {[shift?.start ? shift.start + '–' + shift.end : '', text].filter(Boolean).join(' · ') ||
            'No entries for this date'}
        </span>
      </button>
    </section>
  );
}
export function PhoneCalendarDock({ writable, paint, range, multi, onSelect, onPaint }: any) {
  return (
    <nav className="phone-calendar-dock" aria-label="Selection mode">
      <button disabled={!writable} aria-pressed={multi && range} onClick={() => onSelect(true)}>
        <CalendarRange size={18} />
        Range
      </button>
      <button disabled={!writable} aria-pressed={multi && !range} onClick={() => onSelect(false)}>
        <CheckSquare size={18} />
        Individual
      </button>
      <button disabled={!writable} aria-pressed={!!paint} onClick={onPaint}>
        <Paintbrush size={18} />
        Paint
      </button>
    </nav>
  );
}
export function PhoneEditBar({
  paint,
  setPaint,
  multi,
  dates,
  shifts,
  clipboard,
  onCopy,
  onRepeat,
  range,
  onPaste,
  onMore,
  onDone,
  onUndo,
}: any) {
  const prompt = !multi
    ? 'Tap destination'
    : !range
      ? 'Tap dates'
      : dates.length === 0
        ? 'Tap first date'
        : 'Tap last date';
  const dateLabel = (d: string) => fmt(d, { day: 'numeric', month: 'short' });
  return (
    <div className="phone-edit-bar">
      {paint ? (
        <div className="phone-paint-choices" role="group" aria-label="Paint duty">
          {shifts.map((shift: Shift) => (
            <button
              type="button"
              key={shift.id}
              aria-label={'Paint ' + shift.name}
              aria-pressed={paint === shift.id}
              onClick={() => setPaint(shift.id)}
            >
              <ShiftChip shift={shift} compact />
            </button>
          ))}
          <button
            type="button"
            aria-label="Erase duty"
            aria-pressed={paint === '__erase__'}
            onClick={() => setPaint('__erase__')}
          >
            <Trash2 size={17} />
          </button>
        </div>
      ) : (
        <>
          <strong aria-live="polite">
            {multi && dates.length > 0 && (!range || dates.length > 1) ? dates.length + ' selected' : prompt}
            {multi && dates.length > 0 && range && (
              <small>
                {dateLabel(dates[0])}
                {dates.length > 1 && ' – ' + dateLabel(dates[dates.length - 1])}
              </small>
            )}
          </strong>
          {multi ? (
            <button type="button" className="range-copy" disabled={!dates.length} onClick={onCopy}>
              Copy
            </button>
          ) : (
            clipboard && (
              <button type="button" onClick={onPaste}>
                <ClipboardPaste size={17} />
                {clipboard.cut ? 'Move' : 'Paste'}
              </button>
            )
          )}
          {multi && dates.length > 0 && <button className="range-repeat" type="button" onClick={onRepeat}>Repeat</button>}
          <button type="button" aria-label="More editing tools" onClick={onMore}>
            Tools
          </button>
        </>
      )}
      <button type="button" className="phone-edit-undo" aria-label="Undo" onClick={onUndo}>
        <Undo2 size={18} />
      </button>
      <button type="button" className="phone-edit-done" onClick={onDone}>
        <Check size={16} />
        Done
      </button>
    </div>
  );
}
export function PhoneCalendarMenu({ onPage, onModal, onClose, onShare, role }: any) {
  const navigate = (page: string) => {
    onPage(page);
    onClose();
  };
  return (
    <Sheet title="Calendar menu" onClose={onClose}>
      <div className="phone-menu-list">
        <button onClick={() => onModal('search')}>Search calendar</button>
        <button onClick={() => onModal('views')}>Calendar views</button>
        <button onClick={() => navigate('Insights')}>Summary &amp; hours</button>
        {role === 'owner' && <button onClick={onShare}>Share schedule</button>}
        <button onClick={() => onModal('options')}>Calendar tools &amp; files</button>
        <button onClick={() => navigate('More')}>Settings &amp; help</button>
      </div>
    </Sheet>
  );
}

export function PhoneCalendarToolbar({
  view,
  onView,
  hours,
  overtime,
  onSummary,
  comparing,
  onCompare,
  writable,
  editing,
  onEdit,
  onAdd,
}: any) {
  return (
    <div className="phone-calendar-toolbar">
      <div className="phone-view-switch" role="group" aria-label="Calendar view">
        {['Month', 'Week'].map((name) => (
          <button type="button" key={name} aria-pressed={view === name} onClick={() => onView(name)}>
            {name}
          </button>
        ))}
      </div>
      <button
        className="phone-summary"
        type="button"
        aria-label={
          view === 'Week' ? 'Weekly summary and scheduled hours' : 'Monthly summary and scheduled hours'
        }
        aria-description={
          overtime?.overtimeEntries
            ? hours +
              ' planned hours, ' +
              overtime.overtimeEntries +
              ' overtime entries, ' +
              Math.round(overtime.overtimeHours * 60) +
              ' timed overtime minutes'
            : hours + ' planned hours'
        }
        onClick={onSummary}
      >
        <span>
          <ChartNoAxesColumn size={14} />
          {Number(hours || 0).toLocaleString(undefined, { maximumFractionDigits: 1 })}h
        </span>
        {overtime?.overtimeEntries > 0 && (
          <small className="period-ot">
            OT{' '}
            {overtime.untimedOvertime
              ? '×' + overtime.overtimeEntries
              : overtime.overtimeHours.toLocaleString(undefined, { maximumFractionDigits: 2 }) + 'h'}
          </small>
        )}
      </button>
      {comparing && (
        <button type="button" className="phone-compare" aria-label="Compare rosters" onClick={onCompare}>
          <Heart size={18} />
        </button>
      )}
      {writable && !editing && (
        <button className="phone-add-button" type="button" onClick={onAdd}>
          <Plus size={17} />
          Add
        </button>
      )}
      {writable && (
        <button className="phone-edit-toggle" type="button" aria-pressed={editing} onClick={onEdit}>
          {editing ? <Check size={16} /> : <Pencil size={16} />}
          <span>{editing ? 'Done' : 'Edit'}</span>
        </button>
      )}
    </div>
  );
}
