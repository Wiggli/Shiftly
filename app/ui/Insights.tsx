'use client';
import { useState } from 'react';
import { durationLabel } from '../../lib/entry-duration';
import { entryTime } from './entryDisplay';
import { entrySummary, type OvertimeRow } from '../../lib/entry-summary';
import { type Snapshot, stats, isDate } from '../../lib/engine';
import { Field, fmt } from './primitives';
export default function Insights({
  s,
  month,
  start,
  end,
  settings,
  onSettings,
  initialRange,
}: {
  s: Snapshot;
  month: string;
  start: string;
  end: string;
  settings: { rate?: number };
  onSettings: (settings: { rate: number }) => void;
  initialRange?: { start: string; end: string } | null;
}) {
  const [from, setFrom] = useState(initialRange?.start || start),
    [to, setTo] = useState(initialRange?.end || end);
  const valid = isDate(from) && isDate(to) && from <= to;
  const rows: OvertimeRow[] = [];
  const t = stats(s, from, to),
    entries = entrySummary(s, from, to, rows);
  return (
    <>
      <p className="insights-period" role="status">
        {fmt(from, { day: 'numeric', month: 'short', year: 'numeric' })} –{' '}
        {fmt(to, { day: 'numeric', month: 'short', year: 'numeric' })}
      </p>
      <div className="two-col">
        <button
          className="quiet-button"
          onClick={() => {
            setFrom(start);
            setTo(end);
          }}
        >
          This month
        </button>
        <button
          className="quiet-button"
          onClick={() => {
            setFrom(month.slice(0, 4) + '-01-01');
            setTo(month.slice(0, 4) + '-12-31');
          }}
        >
          This year
        </button>
      </div>
      <details className="disclosure">
        <summary>
          Custom date range · {fmt(from)} to {fmt(to)}
        </summary>
        <div className="stats-range">
          <Field label="From">
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </Field>
          <Field label="To">
            <input type="date" min={from} value={to} onChange={(e) => setTo(e.target.value)} />
          </Field>
        </div>
      </details>
      {!valid && (
        <p role="status" className="danger">
          Choose a valid start and end date.
        </p>
      )}
      <div className="stat-grid">
        {[
          ['Planned duty hours', t.total.toFixed(1), 'After unpaid breaks; overtime separate'],
          ['Work shifts', t.work, `${t.night} overnight · ${t.weekend} weekend`],
          ['Days off', t.off, 'Time to recharge'],
          ['Leave days', entries.leaveDays, 'Dates with leave or sick leave'],
        ].map(([label, value, sub]) => (
          <article key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
            <small>{sub}</small>
          </article>
        ))}
      </div>
      <p className="insights-annotations" aria-label="Overtime summary">
        <strong>{entries.overtimeHours.toFixed(1)} overtime hours</strong>
        <span>
          {' '}
          · {entries.overtimeEntries} {entries.overtimeEntries === 1 ? 'entry' : 'entries'}
          {entries.untimedOvertime > 0 ? ` · ${entries.untimedOvertime} without full times` : ''}
        </span>
      </p>
      {rows.length > 0 && (
        <details open className="disclosure overtime-breakdown">
          <summary>Overtime by date</summary>
          {rows.map(({ date, event, hours }) => (
            <div key={date + event.id}>
              <span>
                {fmt(date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                <small>{entryTime(event) || 'Time not set'}</small>
              </span>
              <strong>{hours === undefined ? 'Incomplete' : durationLabel(Math.round(hours * 60))}</strong>
            </div>
          ))}
        </details>
      )}
      <p className="small muted">
        Overtime is shown separately. Leave entries keep your planned duties in place.
      </p>
      <div className="insights-grid">
        <article className="insight-panel">
          <h3>Your shift balance</h3>
          <div className="bar-chart">
            {s.shifts
              .filter((sh) => t.counts[sh.id] > 0)
              .map((sh) => (
                <div key={sh.id}>
                  <span>
                    {sh.emoji} {sh.name}
                  </span>
                  <div>
                    <i
                      style={{
                        width: ((t.counts[sh.id] || 0) / Math.max(...Object.values(t.counts), 1)) * 100 + '%',
                        background: sh.color,
                      }}
                    />
                  </div>
                  <strong>{t.counts[sh.id] || 0}</strong>
                </div>
              ))}
          </div>
        </article>
        <article className="insight-panel">
          <h3>A little more perspective</h3>
          <div className="metric-row">
            <span>Longest planned work streak</span>
            <strong>{t.longest} days</strong>
          </div>
          <div className="metric-row">
            <span>Average planned weekly hours</span>
            <strong>
              {valid
                ? ((t.total / Math.max(1, (Date.parse(to) - Date.parse(from)) / 86400000 + 1)) * 7).toFixed(1)
                : '0.0'}
            </strong>
          </div>
          <div className="metric-row">
            <span>Night shifts</span>
            <strong>{t.night}</strong>
          </div>
          <div className="metric-row">
            <span>Weekend shifts</span>
            <strong>{t.weekend}</strong>
          </div>
        </article>
      </div>
      <details open className="disclosure">
        <summary>Optional pay estimate</summary>
        <article className="insight-panel pay-panel">
          <div>
            <span className="eyebrow">OPTIONAL PAY ESTIMATE</span>
            <h3>Time well accounted for</h3>
            <p>Use a base hourly rate, or set individual rates in your shift types.</p>
          </div>
          <Field label="Base hourly rate (€)">
            <input
              disabled={s.role !== 'owner'}
              type="number"
              min="0"
              step="0.01"
              value={settings.rate || 0}
              onChange={(e) => onSettings({ rate: +e.target.value })}
            />
          </Field>
          <div className="pay-total">
            €{t.pay.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            <small>Estimated gross pay</small>
          </div>
        </article>
        <p className="muted small">
          Pay estimates use planned duties and configured rates, excluding overtime entries, leave
          adjustments, tax and allowances.
        </p>
      </details>
    </>
  );
}
