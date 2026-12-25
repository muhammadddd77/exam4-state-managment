import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { StateIcon } from '@/app/ui/state-icon';
import type { Data } from './api/data';
import type { Issue } from './api/issues';
import { DAY, getToday } from './dates';

type Props = { issues: Issue[]; data: Data; openIssue: (issueId: string) => void };

const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export function Calendar({ issues, data, openIssue }: Props) {
  const today = getToday();
  const [date, setDate] = useState(today);

  const year = new Date(date).getUTCFullYear();
  const month = new Date(date).getUTCMonth();
  const monthStart = Date.UTC(year, month, 1);
  const monthEnd = Date.UTC(year, month + 1, 1);
  const title = new Date(monthStart).toLocaleDateString('ru', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const noDate = issues.filter((issue) => !issue.due_date).length;

  const emptyDays = (new Date(monthStart).getUTCDay() + 6) % 7;
  const days: number[] = [];
  let day = monthStart - emptyDays * DAY;
  while (day < monthEnd || days.length % 7 !== 0) {
    days.push(day);
    day += DAY;
  }

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center gap-1">
        <h2 className="mr-3 min-w-44 text-lg font-semibold">{title}</h2>
        <button onClick={() => setDate(monthStart - DAY)} title="Прошлый месяц" className="icon-button">
          <ChevronLeft size={18} />
        </button>
        <button onClick={() => setDate(monthEnd)} title="Следующий месяц" className="icon-button">
          <ChevronRight size={18} />
        </button>
        <button onClick={() => setDate(today)} className="item w-auto border border-line">Сегодня</button>
        {noDate > 0 && <p className="ml-auto text-sm text-muted">Без срока: {noDate}</p>}
      </div>

      <div className="grid grid-cols-7 border-t border-l border-line">
        {weekDays.map((name) => (
          <p key={name} className="border-r border-b border-line bg-panel px-2 py-1.5 text-sm text-muted">{name}</p>
        ))}

        {days.map((day) => {
          const key = new Date(day).toISOString().slice(0, 10);
          const list = issues.filter((issue) => issue.due_date?.slice(0, 10) === key);
          const inMonth = day >= monthStart && day < monthEnd;

          return (
            <div
              key={day}
              className={`min-h-28 min-w-0 border-r border-b border-line p-1.5 ${inMonth ? '' : 'bg-panel text-muted'}`}
            >
              <p
                className={`mb-1 grid size-7 place-items-center rounded-full text-sm ${
                  day === today ? 'bg-ink font-semibold text-ground' : ''
                }`}
              >
                {new Date(day).getUTCDate()}
              </p>

              {list.map((issue) => {
                const state = data.states.find((state) => state.id === issue.state_id);

                return (
                  <button
                    key={issue.id}
                    onClick={() => openIssue(issue.id)}
                    title={issue.title}
                    className="mb-1 flex h-7 w-full cursor-pointer items-center gap-1.5 rounded-md border border-line bg-ground px-1.5 text-left text-xs text-ink hover:bg-active"
                  >
                    {state && <StateIcon group={state.group} color={state.color} size={14} />}
                    <span className="truncate">{issue.title}</span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
