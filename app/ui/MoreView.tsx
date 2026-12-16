'use client';
import { matchesTool } from './toolSearch';
import { useState } from 'react';
import {
  Paintbrush,
  CalendarPlus,
  FileText,
  ArrowLeftRight,
  User,
  Watch,
  NotebookPen,
  CalendarOff,
  SlidersHorizontal,
  Layers,
  X,
  Search,
  BarChart3,
  Settings,
  Users,
  Download,
  CalendarDays,
  BookOpen,
  RefreshCw,
  Info,
  Clock,
} from 'lucide-react';
import { ToolRows, type MenuTool } from './ScheduleTools';

export default function MoreView({
  plan = [],
  onPaint,
  onQuick,
  onEvent,
  onRange,
  date,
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
  const groups: [string, readonly MenuTool[]][] = [
    ['Plan shifts', [...plan, primary[0]]],
    [
      'Calendar views & hours',
      [
        [
          'Search calendar',
          'Find shifts, overtime, leave and notes by date or word',
          Search,
          () => onModal('search'),
          'blue',
        ],
        [
          'Calendar views',
          'Choose Month, Week, Agenda or Year',
          CalendarDays,
          () => onModal('views'),
          'purple',
        ],
        [
          'Compare schedules',
          'Choose whose shifts to see side by side',
          ArrowLeftRight,
          () => onModal('compare'),
          'orange',
        ],
        extra[0],
      ],
    ],
    ...(onQuick
      ? [
          [
            'Edit shifts',
            [
              ['Change a shift', 'Choose or create a duty for ' + date, Layers, () => onModal('day'), 'blue'],
              ['Apply shift to dates', 'Pick a shift and tap dates to assign it', Paintbrush, onPaint, 'purple'],
              [
                'Move or clear shifts',
                'Select dates, then tap More to move or clear shifts',
                CalendarDays,
                onRange,
                'orange',
              ],
              [
                'Overtime',
                'Add extra hours on ' + date + ' and keep your shift',
                Watch,
                () => onQuick('overtime'),
                'blue',
              ],
              [
                'Leave',
                'Record time off on ' + date + ' and keep your shift',
                CalendarOff,
                () => onQuick('leave'),
                'green',
              ],
              ['Note', 'Add a reminder for ' + date, NotebookPen, () => onQuick('note'), 'orange'],
              [
                'Appointment or event',
                'Set times, repeats, colour and privacy',
                CalendarPlus,
                onEvent,
                'purple',
              ],
            ],
          ] as [string, MenuTool[]],
        ]
      : []),
    [
      'Schedules & access',
      [
        extra[1],
        primary[2],
        shortcuts[2],
        ['Account', 'Profile, sign-in and sync status', User, () => onModal('account'), 'blue'],
      ],
    ],
    ['Settings & sync', [primary[1], shortcuts[0], shortcuts[1], primary[3]]],
    [
      'Files & history',
      [
        [
          'Calendar tools',
          'Jump to a date, print, export or import calendar files',
          FileText,
          () => onModal('options'),
          'blue',
        ],
        extra[2],
        extra[3],
      ],
    ],
    ['Help & updates', [primary[4], extra[4], extra[5]]],
  ];
  const results = groups
    .flatMap(([, items]) => items)
    .filter(([title, description]) => matchesTool(query, title, description));
  return (
    <div className="grouped-menu simple-options">
      <div className="tool-finder">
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
        {!query && (
          <select
            aria-label="Jump to tools"
            value=""
            onChange={(event) => {
              if (!event.target.value) return;
              const heading = document.getElementById(event.target.value);
              heading?.focus({ preventScroll: true });
              heading?.scrollIntoView({ block: 'start' });
            }}
          >
            <option value="" disabled>
              Jump to
            </option>
            {groups.map(([label], i) => (
              <option key={label} value={'tools-' + i}>
                {label}
              </option>
            ))}
          </select>
        )}
      </div>
      {query ? (
        results.length ? (
          <ToolRows items={results} />
        ) : (
          <p role="status">No tools found. Try “sync” or “hours”.</p>
        )
      ) : (
        <>
          {groups.map(([label, items], i) => (
            <section key={label} aria-labelledby={'tools-' + i}>
              <h2 tabIndex={-1} id={'tools-' + i} className="menu-section-label">
                {label}
              </h2>
              <ToolRows items={items} />
            </section>
          ))}
        </>
      )}
    </div>
  );
}
