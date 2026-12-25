import { useParams } from 'next/navigation';
import { errorText } from '@/app/auth/api/axios';
import { Avatar } from '@/app/ui/avatar';
import type { Data } from './api/data';
import { changeIssue, type Changes, type Group, type Issue } from './api/issues';
import { formatDate } from './dates';
import { priorities } from './priority';

type Props = {
  issues: Issue[];
  setGroups: (groups: Group[]) => void;
  data: Data;
  canEdit: boolean;
  setError: (error: string) => void;
  openIssue: (issueId: string) => void;
};

export function IssueTable({ issues, setGroups, data, canEdit, setError, openIssue }: Props) {
  const { workspaceSlug, projectId } = useParams<{ workspaceSlug: string; projectId: string }>();

  async function change(issue: Issue, changes: Changes) {
    try {
      setError('');
      await changeIssue(workspaceSlug, projectId, issue.id, changes);
      const newIssues = issues.map((item) => {
        if (item.id === issue.id) return { ...item, ...changes };
        return item;
      });
      setGroups([{ key: null, issues: newIssues }]);
    } catch (error) {
      setError(errorText(error));
    }
  }

  return (
    <table className="w-full text-left text-sm">
      <thead className="sticky top-0 z-10 bg-panel">
        <tr>
          <th className="cell pl-6">Код</th>
          <th className="cell">Название</th>
          <th className="cell">Статус</th>
          <th className="cell">Приоритет</th>
          <th className="cell">Исполнители</th>
          <th className="cell">Начало</th>
          <th className="cell">Срок</th>
          <th className="cell pr-6">Автор</th>
        </tr>
      </thead>
      <tbody>
        {issues.map((issue) => {
          const ids = data.assigneeIds[issue.id] || [];
          const people = data.members.filter((member) => ids.includes(member.user_id));
          const author = data.members.find((member) => member.user_id === issue.created_by_id);

          return (
            <tr key={issue.id} className="hover:bg-panel">
              <td className="cell pl-6 text-muted">
                {data.project.identifier}-{issue.sequence_id}
              </td>
              <td className="cell w-full max-w-0">
                <button
                  onClick={() => openIssue(issue.id)}
                  title={issue.title}
                  className="block w-full cursor-pointer truncate text-left font-medium hover:underline"
                >
                  {issue.title}
                </button>
              </td>
              <td className="cell">
                <select
                  aria-label={`Статус: ${issue.title}`}
                  value={issue.state_id}
                  disabled={!canEdit}
                  onChange={(event) => change(issue, { state_id: event.target.value })}
                  className="h-9 w-36 cursor-pointer rounded-lg bg-transparent hover:bg-active"
                >
                  {data.states.map((state) => (
                    <option key={state.id} value={state.id} className="bg-ground">{state.name}</option>
                  ))}
                </select>
              </td>
              <td className="cell">
                <select
                  aria-label={`Приоритет: ${issue.title}`}
                  value={issue.priority}
                  disabled={!canEdit}
                  onChange={(event) => change(issue, { priority: event.target.value })}
                  className="h-9 w-36 cursor-pointer rounded-lg bg-transparent hover:bg-active"
                >
                  {priorities.map((item) => (
                    <option key={item.id} value={item.id} className="bg-ground">{item.name}</option>
                  ))}
                </select>
              </td>
              <td className="cell">
                <div className="flex gap-1">
                  {people.map((person) => (
                    <span key={person.user_id} title={person.user.display_name}>
                      <Avatar user={person.user} className="size-6 text-xs" />
                    </span>
                  ))}
                </div>
              </td>
              <td className="cell">{formatDate(issue.start_date)}</td>
              <td className="cell">{formatDate(issue.due_date)}</td>
              <td className="cell max-w-40 truncate pr-6">{author?.user.display_name}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
