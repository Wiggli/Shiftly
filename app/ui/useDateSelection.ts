import { useEffect, useRef, type PointerEvent, type MouseEvent } from 'react';
import { fillSelection } from '../../lib/roster-planning';

// Keep the calendar still while dragging. Only commit the preview on release.
export function useDateSelection(
  enabled: boolean,
  dates: string[],
  preview: (dates: string[]) => void,
  commit: (dates: string[], waitingForEnd: boolean) => void
) {
  const pointer = useRef<{
    id: number;
    start: string;
    end: string;
    timer: number;
    held: boolean;
    dragged: boolean;
  } | null>(null);
  const consumed = useRef(false);
  useEffect(
    () => () => {
      if (pointer.current) window.clearTimeout(pointer.current.timer);
      pointer.current = null;
    },
    [enabled]
  );

  function span(first: string, last: string) {
    return [...new Set([...dates, ...fillSelection([first, last])])].sort();
  }
  if (!enabled) return {};
  return {
    onPointerDownCapture(event: PointerEvent<HTMLDivElement>) {
      if (event.button !== 0 || !event.isPrimary || pointer.current) return;
      consumed.current = false;
      const cell = (event.target as HTMLElement).closest<HTMLElement>('[data-roster-date]');
      const start = cell?.dataset.rosterDate;
      if (!cell || !start) return;
      cell.setPointerCapture(event.pointerId);
      const timer = window.setTimeout(() => {
        const active = pointer.current;
        if (!active || active.dragged) return;
        active.held = true;
        preview([start]);
      }, 450);
      pointer.current = { id: event.pointerId, start, end: start, timer, held: false, dragged: false };
    },
    onPointerMoveCapture(event: PointerEvent<HTMLDivElement>) {
      const active = pointer.current;
      if (!active || event.pointerId !== active.id) return;
      const cell = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest<HTMLElement>('[data-roster-date]');
      if (!cell || !event.currentTarget.contains(cell)) return;
      const date = cell.dataset.rosterDate;
      if (!date || date === active.end) return;
      window.clearTimeout(active.timer);
      active.end = date;
      active.dragged = true;
      preview(fillSelection([active.start, date]));
    },
    onPointerUpCapture(event: PointerEvent<HTMLDivElement>) {
      const active = pointer.current;
      if (!active || active.id !== event.pointerId) return;
      window.clearTimeout(active.timer);
      pointer.current = null;
      consumed.current = active.dragged || active.held;
      if (!consumed.current) return;
      preview([]);
      if (active.dragged) commit(span(active.start, active.end), false);
      else commit([active.start], true);
    },
    onPointerCancelCapture() {
      if (pointer.current) window.clearTimeout(pointer.current.timer);
      pointer.current = null;
      preview([]);
    },
    onClickCapture(event: MouseEvent) {
      if (consumed.current && event.detail !== 0) event.stopPropagation();
      consumed.current = false;
    },
  };
}
