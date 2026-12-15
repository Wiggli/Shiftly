'use client';
import { matchesTool } from './toolSearch';
import { useState } from 'react';
import {
  CalendarRange,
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
type MenuTool = readonly [
  title: string,
  description: string,
  icon: typeof CalendarDays,
  action: () => void,
  tone: 'gray' | 'blue' | 'purple' | 'green' | 'orange',
];

export default function MoreView({
  onRange,
  onPage,
  onModal,
  onSettings,
  shared = false,
  scheduleTitle,
}: any) {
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
  const copy = ['Copy dates', 'Repeat a range of shifts', CalendarRange, onRange, 'blue'] as const;
  const results = [...shortcuts, ...primary, ...extra, ...(onRange ? [copy] : [])].filter(
    ([title, description]) => matchesTool(query, title, description)
  );
  const rows = (items: readonly MenuTool[]) => (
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
          <section aria-label="Schedule tools">
            <h2 className="menu-section-label">Schedule</h2>
            {rows([primary[0], extra[0], extra[1]])}
          </section>
          <section aria-label="Preferences and access">
            <h2 className="menu-section-label">Preferences &amp; access</h2>
            {rows([primary[1], primary[2], primary[3], primary[4]])}
          </section>
          <details className="disclosure">
            <summary>Backup, history &amp; guides</summary>
            {rows(extra.slice(2))}
          </details>
        </>
      )}
    </div>
  );
}
