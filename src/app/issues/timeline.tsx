import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import type { Data } from './api/data';
import type { Issue } from './api/issues';
import { DAY, formatDate, getToday } from './dates';

type Props = { issues: Issue[]; data: Data; openIssue: (issueId: string) => void };

function getPeriod(scale: string, date: number) {
  const year = new Date(date).getUTCFullYear();
  const month = new Date(date).getUTCMonth();

  if (scale === 'week') {
    const weekDay = (new Date(date).getUTCDay() + 6) % 7;
    const start = date - weekDay * DAY;
    return { start: start, end: start + 7 * DAY };
  }

  if (scale === 'month') {
    return { start: Date.UTC(year, month, 1), end: Date.UTC(year, month + 1, 1) };
  }

  const first = month - (month % 3);
  return { start: Date.UTC(year, first, 1), end: Date.UTC(year, first + 3, 1) };
}

function getMarks(scale: string, start: number, end: number) {
  const marks = [];
  for (let day = start; day < end; day += DAY) {
    const date = new Date(day);
    if (scale === 'week') {
      const name = date.toLocaleDateString('ru', { weekday: 'short', day: 'numeric', timeZone: 'UTC' });
      marks.push({ day: day, name: name });
    } else if (scale === 'month') {
      marks.push({ day: day, name: String(date.getUTCDate()) });
    } else if (date.getUTCDate() === 1) {
      marks.push({ day: day, name: date.toLocaleDateString('ru', { month: 'long', timeZone: 'UTC' }) });
    }
  }
  return marks;
}

export function Timeline({ issues, data, openIssue }: Props) {
  const today = getToday();
  const [scale, setScale] = useState('month');
  const [date, setDate] = useState(today);

  const { start, end } = getPeriod(scale, date);
  const marks = getMarks(scale, start, end);
  const lastDay = new Date(end - DAY).toISOString();
  const noDates = issues.filter((issue) => !issue.start_date && !issue.due_date).length;

  function getPercent(time: number) {
    return ((time - start) / (end - start)) * 100;
  }

  const rows = [];
  for (const issue of issues) {
    const first = issue.start_date || issue.due_date;
    const last = issue.due_date || issue.start_date;
    if (!first || !last) continue;

    const from = Math.max(Date.parse(first), start);
    const to = Math.min(Date.parse(last) + DAY, end);
    if (from < to) rows.push({ issue: issue, from: from, to: to });
  }

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center gap-1">
        <h2 className="mr-3 min-w-52 text-lg font-semibold">
          {formatDate(new Date(start).toISOString())} – {formatDate(lastDay)} {new Date(start).getUTCFullYear()}
        </h2>
        <button onClick={() => setDate(start - DAY)} title="Назад" className="icon-button">
          <ChevronLeft size={18} />
        </button>
        <button onClick={() => setDate(end)} title="Вперёд" className="icon-button">
          <ChevronRight size={18} />
        </button>
        <button onClick={() => setDate(today)} className="item w-auto border border-line">Сегодня</button>
        {noDates > 0 && <p className="ml-auto text-sm text-muted">Без дат: {noDates}</p>}
        <select
          aria-label="Масштаб"
          value={scale}
          onChange={(event) => setScale(event.target.value)}
          className={`input mt-0 h-9 w-auto px-2 text-sm ${noDates > 0 ? 'ml-3' : 'ml-auto'}`}
        >
          <option value="week">Неделя</option>
          <option value="month">Месяц</option>
          <option value="quarter">Квартал</option>
        </select>
      </div>

      <div className="grid grid-cols-[240px_1fr] rounded-lg border border-line text-sm">
        <div className="border-r border-line">
          <p className="h-10 border-b border-line bg-panel px-3 leading-10 text-muted">Задача</p>
          {rows.map(({ issue }) => (
            <button
              key={issue.id}
              onClick={() => openIssue(issue.id)}
              title={issue.title}
              className="block h-11 w-full cursor-pointer truncate px-3 text-left font-medium hover:bg-panel"
            >
              {issue.title}
            </button>
          ))}
        </div>

        <div className="relative overflow-hidden">
          <div className="h-10 border-b border-line bg-panel" />
          {marks.map((mark) => (
            <span
              key={mark.day}
              style={{ left: `${getPercent(mark.day)}%` }}
              className="absolute inset-y-0 border-l border-line pl-1 text-xs leading-10 whitespace-nowrap text-muted"
            >
              {mark.name}
            </span>
          ))}
          {today >= start && today < end && (
            <span
              title="Сегодня"
              style={{ left: `${getPercent(today + DAY / 2)}%` }}
              className="absolute top-10 bottom-0 w-0.5 bg-danger"
            />
          )}

          {rows.map(({ issue, from, to }) => {
            const state = data.states.find((state) => state.id === issue.state_id);

            return (
              <div key={issue.id} className="relative h-11">
                <button
                  onClick={() => openIssue(issue.id)}
                  aria-label={issue.title}
                  title={`${issue.title}: ${formatDate(issue.start_date)} – ${formatDate(issue.due_date)}`}
                  style={{
                    left: `${getPercent(from)}%`,
                    width: `${getPercent(to) - getPercent(from)}%`,
                    background: state?.color,
                  }}
                  className="absolute top-2.5 h-6 cursor-pointer rounded-md border border-muted hover:opacity-80"
                />
              </div>
            );
          })}
        </div>
      </div>

      {rows.length === 0 && <p className="mt-4 text-muted">В эти дни задач нет.</p>}
    </div>
  );
}
