import type { Event } from '../../lib/engine';
import { entryMinutes, durationLabel } from '../../lib/entry-duration';

export default function TimeFeedback({ event, timezone }: { event: Event; timezone?: string }) {
  const minutes = timezone ? entryMinutes(event.date, event, timezone) : undefined;
  if (minutes === undefined || !event.endTime) return null;
  const overnight = event.endTime <= event.time;
  return (
    <output className="time-feedback">
      {minutes > 0 && <strong>{durationLabel(minutes)}</strong>}
      {overnight ? 'Ends the next day.' : 'Ends the same day.'}
    </output>
  );
}
