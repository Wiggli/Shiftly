import { CalendarRange, ChevronRight, Layers, ListPlus, Repeat2 } from 'lucide-react';
import type { Pattern, Snapshot } from '../../lib/engine';
import { patternTimeline } from '../../lib/pattern-timeline';
import { recentCycle } from '../../lib/roster-planning';
import { fmt } from './primitives';

export type MenuTool = readonly [
  title: string,
  description: string,
  icon: typeof CalendarRange,
  action: () => void,
  tone: 'gray' | 'blue' | 'purple' | 'green' | 'orange',
];

export function scheduleTools(
  s: Snapshot,
  select: () => void,
  open: (modal: string) => void,
  extend: (pattern: Pattern) => void
): MenuTool[] {
  const tools: MenuTool[] = [
    [
      'Copy dates from calendar',
      'Tap the first and last dates, then choose how many copies to paste.',
      CalendarRange,
      select,
      'blue',
    ],
  ];
  const latest = [...s.patterns].sort((a, b) => a.start.localeCompare(b.start)).at(-1);
  const last = latest && patternTimeline(latest, latest.start).last;
  if (latest && last)
    tools.push([
      'Continue shift pattern',
      'Extend ' +
        latest.name +
        ' after ' +
        fmt(last, { day: 'numeric', month: 'short', year: 'numeric' }) +
        ' in the same order.',
      Repeat2,
      () => extend(latest),
      'green',
    ]);

  if (recentCycle(s))
    tools.push([
      'Continue existing roster',
      'Review the last shifts entered by date and repeat them from the next day.',
      Repeat2,
      () => open('continue-roster'),
      'green',
    ]);
  tools.push([
    'Build a pattern',
    'Start with a preset or choose each shift in order.',
    ListPlus,
    () => open('pattern-choice'),
    'purple',
  ]);
  if (latest)
    tools.push([
      'Use a saved pattern',
      last
        ? 'Choose a sequence and a new start date.'
        : latest.name + ' already repeats automatically. Start a copy on another date.',
      Layers,
      () => open('place-pattern'),
      'orange',
    ]);
  return tools;
}

export function ToolRows({ items, compact = false }: { items: readonly MenuTool[]; compact?: boolean }) {
  return (
    <div className="more-menu">
      {items.map(([title, description, Icon, action, tone]) => (
        <button
          key={title}
          className="more-row"
          onClick={action}
          aria-label={compact ? title : undefined}
          aria-description={compact ? description : undefined}
        >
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
}
