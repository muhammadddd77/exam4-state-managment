import { Plus } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { errorText } from '@/app/auth/api/axios';
import { StateIcon } from '@/app/ui/state-icon';
import type { Data } from './api/data';
import { changeIssue, type Changes, type Group, type Issue } from './api/issues';
import { IssueInfo } from './issue-info';

type Props = {
  groups: Group[];
  setGroups: (groups: Group[]) => void;
  data: Data;
  canEdit: boolean;
  setError: (error: string) => void;
  openIssue: (issueId: string) => void;
  openNew: (stateId: string) => void;
};

function getOrder(prev?: Issue, next?: Issue) {
  if (prev && next) return (prev.sort_order + next.sort_order) / 2;
  if (next) return next.sort_order - 1;
  if (prev) return prev.sort_order + 1;
  return 0;
}

export function Board({ groups, setGroups, data, canEdit, setError, openIssue, openNew }: Props) {
  const { workspaceSlug, projectId } = useParams<{ workspaceSlug: string; projectId: string }>();
  const [dragged, setDragged] = useState<Issue | null>(null);
  const [over, setOver] = useState('');

  function getColumn(stateId: string) {
    return groups.find((group) => group.key === stateId)?.issues || [];
  }

  async function drop(stateId: string, nextId: string) {
    const issue = dragged;
    setDragged(null);
    setOver('');
    if (!issue || issue.id === nextId) return;

    let column = getColumn(stateId).filter((item) => item.id !== issue.id);
    let index = column.findIndex((item) => item.id === nextId);
    if (index === -1) index = column.length;

    const prev = column[index - 1];
    const next = column[index];
    column.splice(index, 0, { ...issue, state_id: stateId, sort_order: getOrder(prev, next) });

    const renumber = prev && next && prev.sort_order === next.sort_order;
    if (renumber) column = column.map((item, i) => ({ ...item, sort_order: i }));

    const newGroups = data.states.map((state) => {
      if (state.id === stateId) return { key: state.id, issues: column };
      return { key: state.id, issues: getColumn(state.id).filter((item) => item.id !== issue.id) };
    });

    try {
      setError('');
      setGroups(newGroups);
      for (const item of column) {
        const isMoved = item.id === issue.id;
        if (!isMoved && !renumber) continue;

        const changes: Changes = { sort_order: item.sort_order };
        if (isMoved && issue.state_id !== stateId) changes.state_id = stateId;
        await changeIssue(workspaceSlug, projectId, item.id, changes);
      }
    } catch (error) {
      setGroups(groups);
      setError(errorText(error));
    }
  }

  return (
    <div className="flex min-h-0 flex-1 gap-4 overflow-x-auto p-6">
      {data.states.map((state) => {
        const issues = getColumn(state.id);

        return (
          <section
            key={state.id}
            onDragOver={(event) => {
              event.preventDefault();
              setOver(state.id);
            }}
            onDrop={() => drop(state.id, '')}
            className={`flex w-72 shrink-0 flex-col rounded-xl bg-panel ${over === state.id ? 'outline-2 outline-ink' : ''}`}
          >
            <header className="flex h-12 shrink-0 items-center gap-2 pr-1.5 pl-3">
              <StateIcon group={state.group} color={state.color} />
              <h2 className="truncate font-semibold">{state.name}</h2>
              <p className="text-sm text-muted">{issues.length}</p>
              {canEdit && (
                <button
                  onClick={() => openNew(state.id)}
                  title={`Новая задача: ${state.name}`}
                  className="icon-button ml-auto"
                >
                  <Plus size={18} />
                </button>
              )}
            </header>

            <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2 pt-0.5">
              {issues.map((issue) => (
                <div
                  key={issue.id}
                  draggable={canEdit}
                  onDragStart={() => setDragged(issue)}
                  onDragEnd={() => {
                    setDragged(null);
                    setOver('');
                  }}
                  onDragOver={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setOver(issue.id);
                  }}
                  onDrop={(event) => {
                    event.stopPropagation();
                    drop(state.id, issue.id);
                  }}
                  onClick={() => openIssue(issue.id)}
                  className={`cursor-pointer rounded-lg border bg-ground p-3 hover:border-muted ${
                    over === issue.id ? 'border-t-4 border-ink' : 'border-line'
                  } ${dragged?.id === issue.id ? 'opacity-40' : ''}`}
                >
                  <p className="text-xs text-muted">
                    {data.project.identifier}-{issue.sequence_id}
                  </p>
                  <button className="mt-0.5 mb-3 line-clamp-3 cursor-pointer text-left font-medium break-words">
                    {issue.title}
                  </button>
                  <div className="flex flex-wrap items-center gap-2">
                    <IssueInfo issue={issue} data={data} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
