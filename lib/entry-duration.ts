import { addDays, isDate, zonedInstant, type Event } from './engine';

// Use the occurrence date for repeats. A local overnight interval may cross a clock change.
export function entryMinutes(
  date: string,
  { time, endTime }: Pick<Event, 'time' | 'endTime'>,
  timezone: string
) {
  if (!isDate(date) || !time || !endTime) return undefined;
  const finishDate = endTime <= time ? addDays(date, 1) : date;
  const start = zonedInstant(date, time, timezone);
  const finish = zonedInstant(finishDate, endTime, timezone);
  return Math.max(0, (finish - start) / 60000);
}

export function durationLabel(minutes: number) {
  const hours = Math.floor(minutes / 60),
    rest = minutes % 60;
  return [hours ? hours + 'h' : '', rest ? rest + 'm' : ''].filter(Boolean).join(' ') || '0m';
}
