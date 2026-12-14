'use client';
import { useState } from 'react';
import {
  SlidersHorizontal,
  Layers,
  X,
  Search,
  BarChart3,
  Settings,
  Users,
  Download,
  ChevronRight,
  CalendarDays,
  BookOpen,
  RefreshCw,
  Info,
  Clock,
} from 'lucide-react';
export default function MoreView({ onPage, onModal, onSettings, shared = false, scheduleTitle }: any) {
  const [filter, setFilter] = useState('');
  const query = filter.trim().toLowerCase();
  const settings = onSettings || (() => onPage('Settings'));
  const primary = [
    [
      scheduleTitle || 'My schedule',
      shared ? 'View this shared schedule' : 'Set up or change your normal shifts',
      CalendarDays,
      () => onPage('Patterns'),
      'blue',
    ],
    ['Settings', 'Appearance and shift types', Settings, () => settings(''), 'gray'],
    [
      shared ? 'Schedule access' : 'Sharing',
      shared ? 'View the owner and your permission' : 'Choose who can see or edit your schedule',
      Users,
      () => onModal('sharing'),
      'purple',
    ],
    ['Calendar sync', 'Connect Apple Calendar, Google or Outlook', RefreshCw, () => settings('sync'), 'blue'],
    ['App & help', 'Install, update or read the guide', BookOpen, () => onModal('app'), 'green'],
  ] as const;
  const extra = [
    ['Insights', 'Hours, overtime, leave and estimated pay', BarChart3, () => onPage('Insights'), 'green'],
    [
      shared ? 'Switch schedule' : 'Manage schedules',
      shared ? 'Your own and shared schedules' : 'Add another person or job',
      CalendarDays,
      () => onModal(shared ? 'schedules' : 'rosters'),
      'blue',
    ],
    ['Backup & files', 'Import, export and keep a copy', Download, () => settings('data'), 'green'],
    ['Change history', 'Review your saved changes', Clock, () => settings('history'), 'gray'],
    ['Getting started', 'Learn the basics', BookOpen, () => onModal('intro'), 'purple'],
    ['About Shiftly', 'About the app', Info, () => onModal('about'), 'gray'],
  ] as const;
  const shortcuts = [
    [
      'Appearance',
      'Theme, dark mode and calendar layout',
      SlidersHorizontal,
      () => settings('appearance'),
      'purple',
    ],
    ['Shift types', 'Create, edit and restore shifts', Layers, () => settings('shifts'), 'orange'],
    ['Schedule spaces', 'Calendars and time zones', CalendarDays, () => settings('calendars'), 'blue'],
  ] as const;
  const results = [...shortcuts, ...primary, ...extra].filter(([title, description]) =>
    (title + ' ' + description).toLowerCase().includes(query)
  );
  const rows = (items: typeof primary | typeof extra | typeof results) => (
    <div className="more-menu">
      {items.map(([title, description, Icon, action, tone]) => (
        <button key={title} className="more-row" onClick={action}>
          <span className={'menu-icon tone-' + tone}>
            <Icon size={21} />
          </span>
          <span className="menu-copy">
            <strong>{title}</strong>
            <small>{description}</small>
          </span>
          <ChevronRight size={18} />
        </button>
      ))}
    </div>
  );
  return (
    <div className="grouped-menu simple-options">
      <div className="search-input">
        <Search size={18} />
        <input
          aria-label="Find a tool or setting"
          type="search"
          placeholder="Find a tool or setting"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        />
        {filter && (
          <button
            type="button"
            className="icon-button"
            aria-label="Clear filter"
            onClick={() => setFilter('')}
          >
            <X size={18} />
          </button>
        )}
      </div>
      {query ? (
        results.length ? (
          rows(results)
        ) : (
          <p role="status">No tools found. Try “sync” or “hours”.</p>
        )
      ) : (
        <>
          <div className="settings-shortcuts" role="group" aria-label="Quick settings">
            {shortcuts.map(([title, description, Icon, action]) => (
              <button key={title} onClick={action} aria-description={description}>
                <Icon size={21} />
                {title === 'Schedule spaces' ? 'Calendars' : title}
              </button>
            ))}
          </div>
          <section aria-label="App and calendar">
            <h2 className="menu-section-label">App &amp; calendar</h2>
            {rows(primary)}
          </section>
          <section aria-label="Tools and support">
            <h2 className="menu-section-label">Tools &amp; support</h2>
            {rows(extra)}
          </section>
        </>
      )}
    </div>
  );
}
