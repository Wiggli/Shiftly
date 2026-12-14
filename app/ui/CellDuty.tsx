import type { Shift } from '../../lib/engine';

export default function CellDuty({ shift, settings, annotated = false, tile = false }: {
  shift: Shift;
  settings: any;
  annotated?: boolean;
  tile?: boolean;
}) {
  const iconOnly = settings.label === 'icon' && !annotated && settings.icons !== false;
  const showIcon = settings.icons !== false && settings.label !== 'text' && (!tile || iconOnly);
  const classes = ['cell-shift', iconOnly && 'icon-only', annotated && 'annotated-duty',
    shift.short.length > 2 && 'long-duty'].filter(Boolean).join(' ');
  return (
    <div aria-label={'Planned duty: ' + shift.name} className={classes}>
      {showIcon && <span>{shift.emoji}</span>}
      {!iconOnly && <strong>{shift.short}</strong>}
      {settings.times && shift.start && <small>{shift.start}</small>}
    </div>
  );
}
