import type { Data } from './api/data';
import { priorities } from './priority';

type Props = {
  params: URLSearchParams;
  change: (name: string, value: string) => void;
  data: Data;
};

type Option = { id: string; name: string };

export function Filters({ params, change, data }: Props) {
  const people = data.members.map((member) => ({ id: member.user_id, name: member.user.display_name }));
  const parents = data.issues
    .filter((issue) => data.issues.some((child) => child.parent_id === issue.id))
    .map((issue) => ({ id: issue.id, name: issue.title }));

  function select(label: string, name: string, options: Option[]) {
    return (
      <label className="text-sm font-medium">
        {label}
        <select
          value={params.get(name) || ''}
          onChange={(event) => change(name, event.target.value)}
          className="input h-9 px-2"
        >
          <option value="">Все</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>{option.name}</option>
          ))}
        </select>
      </label>
    );
  }

  function date(label: string, name: string) {
    return (
      <label className="text-sm font-medium">
        {label}
        <input
          type="date"
          value={params.get(name) || ''}
          onChange={(event) => change(name, event.target.value)}
          className="input h-9 px-2"
        />
      </label>
    );
  }

  return (
    <div className="grid shrink-0 grid-cols-5 gap-4 border-b border-line px-6 py-4">
      {select('Статус', 'state', data.states)}
      {select('Приоритет', 'priority', priorities)}
      {select('Исполнитель', 'assignee', people)}
      {select('Метка', 'label', data.labels)}
      {select('Автор', 'created_by', people)}
      {select('Внутри задачи', 'parent_id', parents)}
      {date('Срок с', 'due_after')}
      {date('Срок до', 'due_before')}
      {date('Создана с', 'created_after')}
      {date('Создана до', 'created_before')}
    </div>
  );
}
