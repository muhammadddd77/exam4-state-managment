import { Plus } from 'lucide-react';
import { StateIcon } from '@/app/ui/state-icon';
import type { Data } from './api/data';
import type { Result } from './api/issues';
import { IssueInfo } from './issue-info';
import { priorities } from './priority';

type Props = {
  result: Result;
  data: Data;
  canEdit: boolean;
  openIssue: (issueId: string) => void;
  openNew: (stateId: string) => void;
};

function getTitles(group: string, data: Data) {
  if (group === 'state') return data.states.map((state) => ({ key: state.id, name: state.name }));
  if (group === 'priority') return priorities.map((item) => ({ key: item.id, name: item.name }));
  if (group === 'assignee') {
    const people = data.members.map((member) => ({ key: member.user_id, name: member.user.display_name }));
    return [...people, { key: null, name: 'Без исполнителя' }];
  }
  return [{ key: null, name: 'Все задачи' }];
}

export function IssueList({ result, data, canEdit, openIssue, openNew }: Props) {
  const titles = getTitles(result.group, data);

  return (
    <div className="p-6">
      {titles.map((title) => {
        const issues = result.groups.find((group) => group.key === title.key)?.issues || [];
        const byState = result.group === 'state';

        if (issues.length === 0 && !byState) return null;

        return (
          <section key={title.key} className="mb-6">
            <header className="flex h-11 items-center gap-2 rounded-lg bg-panel pr-1 pl-4">
              <h2 className="truncate font-semibold">{title.name}</h2>
              <p className="text-sm text-muted">{issues.length}</p>
              {byState && canEdit && (
                <button
                  onClick={() => openNew(title.key || '')}
                  title={`Новая задача: ${title.name}`}
                  className="icon-button ml-auto"
                >
                  <Plus size={18} />
                </button>
              )}
            </header>

            {issues.map((issue) => {
              const state = data.states.find((state) => state.id === issue.state_id);

              return (
                <button
                  key={issue.id}
                  onClick={() => openIssue(issue.id)}
                  className="flex min-h-12 w-full cursor-pointer items-center gap-3 border-b border-line px-4 text-left hover:bg-panel"
                >
                  <span className="w-20 shrink-0 truncate text-sm text-muted">
                    {data.project.identifier}-{issue.sequence_id}
                  </span>
                  {state && (
                    <span title={state.name}>
                      <StateIcon group={state.group} color={state.color} />
                    </span>
                  )}
                  <span className="mr-auto truncate font-medium">{issue.title}</span>
                  <IssueInfo issue={issue} data={data} />
                </button>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
