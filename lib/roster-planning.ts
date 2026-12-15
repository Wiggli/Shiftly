import { addDays, dayNumber, isDate, resolveShift, type Pattern, type Snapshot } from './engine';
import { type RosterBlock, dateRange } from './roster-edit';
import { patternTimeline } from './pattern-timeline';

// Prefer the cycle explaining the most consecutive history. Two matching
// four-day fragments are common inside longer nursing rotations.
export function recentCycle(s: Snapshot) {
  const known = new Set(s.shifts.map((shift) => shift.id));
  const saved = new Map(
    s.occurrences
      .filter(
        (o) => (o.rosterId || 'main') === (s.activeRosterId || 'main') && !o.deleted && known.has(o.shiftId)
      )
      .map((o) => [o.date, o.shiftId])
  );
  const last = [...saved.keys()].sort().at(-1);
  if (!last) return;
  const ids: string[] = [];
  for (let i = 0; i < 732; i++) {
    const id = saved.get(addDays(last, -i));
    if (!id) break;
    ids.push(id);
  }
  let length = 0,
    score = 0;
  for (let n = 2; 2 * n <= ids.length; n++) {
    let matched = n;
    while (matched < ids.length && ids[matched] === ids[matched - n]) matched++;
    if (matched >= 2 * n && matched > score && new Set(ids.slice(0, n)).size > 1) {
      length = n;
      score = matched;
    }
  }
  return { last, length, available: Math.min(366, ids.length) };
}

export function continuePattern(pattern: Pattern, id: string): Pattern {
  const { last } = patternTimeline(pattern, pattern.start);
  if (!last || !pattern.items.length) throw Error('This schedule already repeats continuously.');
  const start = addDays(last, 1);
  if (!isDate(start)) throw Error('The end of the calendar has been reached.');
  const offset = (dayNumber(start) - dayNumber(pattern.start)) % pattern.items.length;
  return {
    id,
    name: pattern.name.slice(0, 87) + ' · continued',
    start,
    repeat: 0,
    items: [...pattern.items.slice(offset), ...pattern.items.slice(0, offset)],
  };
}

export function repeatDraft(items: string[], start: string, id: string, name: string) {
  if (!isDate(start) || !items.some(Boolean)) throw Error('Choose a cycle with at least one shift.');
  return { id, name, items, start, repeat: 0, reviewSelection: true };
}

export function pastePreview(s: Snapshot, block: RosterBlock, start: string) {
  if (!isDate(start)) throw Error('Choose a start date.');
  const end = addDays(start, dayNumber(block.end) - dayNumber(block.start));
  if (!isDate(end)) throw Error('Choose an earlier start date.');
  const shifts = new Map(s.shifts.map((shift) => [shift.id, shift]));
  return block.entries.map((entry) => {
    const date = addDays(start, entry.offset);
    const current = resolveShift(s, date);
    const incoming = shifts.get(entry.shiftId);
    if (entry.shiftId && !incoming)
      throw Error('A copied shift is no longer available. Copy the dates again.');
    return { date, current, incoming };
  });
}

export function fillSelection(dates: string[]) {
  const sorted = [...dates].sort();
  return dateRange(sorted[0], sorted[sorted.length - 1]);
}

// A paste must fit one calendar operation so one Undo restores all copies.
export function copyLimit(block: RosterBlock) {
  return block.cut ? 1 : Math.floor(1000 / Math.max(1, block.entries.length));
}

export function repeatedBlock(block: RosterBlock, copies: number): RosterBlock {
  const limit = copyLimit(block);
  if (!Number.isInteger(copies) || copies < 1 || copies > limit)
    throw Error('Choose a whole number from 1 to ' + limit + '.');
  if (copies === 1) return block;
  const span = dayNumber(block.end) - dayNumber(block.start) + 1;
  return {
    ...block,
    end: addDays(block.start, span * copies - 1),
    entries: Array.from({ length: copies }, (_, i) =>
      block.entries.map((entry) => ({ ...entry, offset: entry.offset + i * span }))
    ).flat(),
  };
}

export function selectDates(current: string[], date: string, range: boolean) {
  if (!range) return current.includes(date) ? current.filter((d) => d !== date) : [...current, date];
  if (current.length !== 1) return [date];
  return current[0] === date ? [] : fillSelection([current[0], date]);
}
