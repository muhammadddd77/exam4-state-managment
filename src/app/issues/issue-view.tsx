'use client';

import { Copy, Ellipsis, ExternalLink, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { errorText } from '@/app/auth/api/axios';
import { Comments } from '@/app/comments/comments';
import { Relations } from '@/app/issue-relations/relations';
import type { Data } from './api/data';
import {
  addAssignee,
  addLabel,
  changeIssue,
  createIssue,
  deleteIssue,
  removeAssignee,
  removeLabel,
  toDate,
  type Changes,
  type Issue,
} from './api/issues';
import { priorities } from './priority';

type Props = {
  issue: Issue;
  data: Data;
  canEdit: boolean;
  onChange: (issueId: string, changes: Changes) => void;
  onDelete: () => void;
  wide?: boolean;
  children: React.ReactNode;
};

export function IssueView({ issue, data, canEdit, onChange, onDelete, wide, children }: Props) {
  const { workspaceSlug, projectId } = useParams<{ workspaceSlug: string; projectId: string }>();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [assigneeIds, setAssigneeIds] = useState(data.assigneeIds[issue.id] || []);
  const [labelIds, setLabelIds] = useState(data.labelIds[issue.id] || []);

  const pageLink = `/issues/${workspaceSlug}/${projectId}/${issue.id}`;
  const author = data.members.find((member) => member.user_id === issue.created_by_id);
  const hasChildren = data.issues.some((item) => item.parent_id === issue.id);
  const parents = data.issues.filter((item) => !item.parent_id && item.id !== issue.id);

  async function save(request: Promise<void>, changes: Changes) {
    try {
      setError('');
      setMessage('Сохраняем…');
      await request;
      setMessage('Сохранено');
      onChange(issue.id, changes);
      return true;
    } catch (error) {
      setMessage('');
      setError(errorText(error));
      return false;
    }
  }

  function change(changes: Changes) {
    save(changeIssue(workspaceSlug, projectId, issue.id, changes), changes);
  }

  function changeTitle(input: HTMLTextAreaElement) {
    const title = input.value.trim();
    if (!title) {
      input.value = issue.title;
      setMessage('');
      setError('Введите название');
      return;
    }
    if (title !== issue.title) change({ title: title });
  }

  function changeDescription(text: string) {
    if (text !== (issue.description || '')) change({ description: text || null });
  }

  function changeStart(input: HTMLInputElement) {
    if (input.validity.valid) change({ start_date: toDate(input.value) });
  }

  function changeDue(input: HTMLInputElement) {
    if (input.validity.valid) change({ due_date: toDate(input.value) });
  }

  function changePoints(input: HTMLInputElement) {
    if (!input.validity.valid) {
      setMessage('');
      setError('Оценка: число не меньше 0');
      return;
    }
    const points = input.value ? Number(input.value) : null;
    if (points !== issue.estimate_points) change({ estimate_points: points });
  }

  async function changeAssignee(id: string) {
    let saved = false;
    if (assigneeIds.includes(id)) {
      setAssigneeIds(assigneeIds.filter((item) => item !== id));
      saved = await save(removeAssignee(workspaceSlug, projectId, issue.id, id), {});
    } else {
      setAssigneeIds([...assigneeIds, id]);
      saved = await save(addAssignee(workspaceSlug, projectId, issue.id, id), {});
    }
    if (!saved) setAssigneeIds(assigneeIds);
  }

  async function changeLabel(id: string) {
    let saved = false;
    if (labelIds.includes(id)) {
      setLabelIds(labelIds.filter((item) => item !== id));
      saved = await save(removeLabel(workspaceSlug, projectId, issue.id, id), {});
    } else {
      setLabelIds([...labelIds, id]);
      saved = await save(addLabel(workspaceSlug, projectId, issue.id, id), {});
    }
    if (!saved) setLabelIds(labelIds);
  }

  async function copy() {
    const newIssue = {
      title: `${issue.title} (копия)`.slice(0, 500),
      description: issue.description || '',
      state_id: issue.state_id,
      priority: issue.priority,
      parent_id: issue.parent_id || '',
      start_date: issue.start_date?.slice(0, 10) || '',
      due_date: issue.due_date?.slice(0, 10) || '',
      estimate_points: issue.estimate_points?.toString() || '',
      assignee_ids: assigneeIds,
      label_ids: labelIds,
    };
    const saved = await save(createIssue(workspaceSlug, projectId, newIssue), {});
    if (saved) setMessage('Копия создана');
  }

  async function remove() {
    if (!confirm('Удалить задачу? Вернуть её будет нельзя.')) return;
    try {
      await deleteIssue(workspaceSlug, projectId, issue.id);
      onDelete();
    } catch (error) {
      setError(errorText(error));
    }
  }

  let columns = 'space-y-8';
  if (wide) columns = 'mx-auto grid max-w-5xl grid-cols-[1fr_320px] grid-rows-[auto_1fr] gap-x-10 gap-y-8';

  return (
    <div className="flex h-full flex-col">
      <header className="flex min-h-14 shrink-0 items-center gap-1 border-b border-line px-4">
        {children}
        <p className="ml-2 font-semibold">
          {data.project.identifier}-{issue.sequence_id}
        </p>
        <p role="status" className="ml-3 text-sm text-muted">{message}</p>
        <button popoverTarget="issue-menu" title="Меню задачи" className="icon-button ml-auto">
          <Ellipsis size={18} />
        </button>
        <div
          id="issue-menu"
          popover="auto"
          onClick={(event) => event.currentTarget.hidePopover()}
          className="menu top-26 right-3 left-auto"
        >
          <Link href={pageLink} target="_blank" className="item">
            <ExternalLink size={16} />
            Открыть в новой вкладке
          </Link>
          {canEdit && (
            <>
              <button onClick={copy} className="item">
                <Copy size={16} />
                Сделать копию
              </button>
              <button onClick={remove} className="item text-danger">
                <Trash2 size={16} />
                Удалить
              </button>
            </>
          )}
        </div>
      </header>

      {error && <p role="alert" className="error mx-6 mt-4">{error}</p>}

      <div className="min-h-0 flex-1 overflow-y-auto p-6">
        <div className={columns}>
          <fieldset disabled={!canEdit} className="-ml-2 min-w-0">
            <textarea
              aria-label="Название"
              rows={1}
              maxLength={500}
              defaultValue={issue.title}
              onBlur={(event) => changeTitle(event.target)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  event.currentTarget.blur();
                }
              }}
              className="plain field-sizing-content resize-none py-1 text-xl font-semibold"
            />
            <textarea
              aria-label="Описание"
              placeholder="Добавьте описание"
              maxLength={50000}
              defaultValue={issue.description || ''}
              onBlur={(event) => changeDescription(event.target.value)}
              className="plain mt-3 field-sizing-content min-h-20 resize-none py-2"
            />
          </fieldset>

          <fieldset disabled={!canEdit} className="row-span-2 min-w-0 space-y-1 text-sm">
            <label className="row">
              Статус
              <select
                value={issue.state_id}
                onChange={(event) => change({ state_id: event.target.value })}
                className="plain h-9"
              >
                {data.states.map((state) => (
                  <option key={state.id} value={state.id} className="bg-ground">{state.name}</option>
                ))}
              </select>
            </label>

            <label className="row">
              Приоритет
              <select
                value={issue.priority}
                onChange={(event) => change({ priority: event.target.value })}
                className="plain h-9"
              >
                {priorities.map((item) => (
                  <option key={item.id} value={item.id} className="bg-ground">{item.name}</option>
                ))}
              </select>
            </label>

            {!hasChildren && (
              <label className="row">
                Внутри задачи
                <select
                  value={issue.parent_id || ''}
                  onChange={(event) => change({ parent_id: event.target.value || null })}
                  className="plain h-9"
                >
                  <option value="" className="bg-ground">Не выбрана</option>
                  {parents.map((item) => (
                    <option key={item.id} value={item.id} className="bg-ground">{item.title}</option>
                  ))}
                </select>
              </label>
            )}

            <label className="row">
              Начало
              <input
                type="date"
                min="2000-01-01"
                defaultValue={issue.start_date?.slice(0, 10)}
                onChange={(event) => changeStart(event.target)}
                className="plain h-9"
              />
            </label>

            <label className="row">
              Срок
              <input
                type="date"
                min="2000-01-01"
                defaultValue={issue.due_date?.slice(0, 10)}
                onChange={(event) => changeDue(event.target)}
                className="plain h-9"
              />
            </label>

            <label className="row">
              Оценка, баллы
              <input
                type="number"
                min={0}
                step="any"
                placeholder="Нет"
                defaultValue={issue.estimate_points ?? ''}
                onBlur={(event) => changePoints(event.target)}
                className="plain h-9"
              />
            </label>

            <p className="row">
              Автор
              <span className="truncate px-2 text-ink">{author?.user.display_name || 'Не в команде'}</span>
            </p>

            <p className="row">
              Создана
              <span className="px-2 text-ink">{new Date(issue.created_at).toLocaleDateString('ru')}</span>
            </p>

            <p className="pt-4 pb-1 text-muted">Исполнители</p>
            <div className="flex flex-wrap gap-2">
              {data.members.map((member) => (
                <label key={member.user_id} className="chip">
                  <input
                    type="checkbox"
                    checked={assigneeIds.includes(member.user_id)}
                    onChange={() => changeAssignee(member.user_id)}
                  />
                  {member.user.display_name}
                </label>
              ))}
            </div>

            <p className="pt-4 pb-1 text-muted">Метки</p>
            {data.labels.length === 0 && <p>В проекте пока нет меток</p>}
            <div className="flex flex-wrap gap-2">
              {data.labels.map((label) => (
                <label key={label.id} className="chip">
                  <input
                    type="checkbox"
                    checked={labelIds.includes(label.id)}
                    onChange={() => changeLabel(label.id)}
                  />
                  <span className="size-2.5 rounded-full" style={{ background: label.color }} />
                  {label.name}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="min-w-0 space-y-8">
            <Relations issueId={issue.id} issues={data.issues} canEdit={canEdit} />
            <Comments issueId={issue.id} members={data.members} canEdit={canEdit} />
          </div>
        </div>
      </div>
    </div>
  );
}
