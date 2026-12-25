import { api } from '@/app/auth/api/axios';
import type { IssueInput } from '../schema';

export type Issue = {
  id: string;
  sequence_id: number;
  title: string;
  description: string | null;
  state_id: string;
  priority: string;
  parent_id: string | null;
  start_date: string | null;
  due_date: string | null;
  estimate_points: number | null;
  sort_order: number;
  created_by_id: string;
  created_at: string;
};

export type Changes = Partial<Issue>;

export type Group = { key: string | null; issues: Issue[] };

export type Result = { view: string; group: string; groups: Group[]; cursor: string | null };

function makeParams(url: URLSearchParams) {
  const params = new URLSearchParams();

  for (const name of ['state', 'priority', 'assignee', 'label']) {
    const value = url.get(name);
    if (value) {
      params.append(name, value);
      params.append(name, value);
    }
  }

  for (const name of ['created_by', 'parent_id', 'search', 'sort_by', 'order']) {
    const value = url.get(name);
    if (value) params.set(name, value);
  }

  const dueAfter = url.get('due_after');
  const dueBefore = url.get('due_before');
  const createdAfter = url.get('created_after');
  const createdBefore = url.get('created_before');
  if (dueAfter) params.set('due_after', `${dueAfter}T00:00:00.000Z`);
  if (dueBefore) params.set('due_before', `${dueBefore}T23:59:59.999Z`);
  if (createdAfter) params.set('created_after', new Date(`${createdAfter}T00:00:00`).toISOString());
  if (createdBefore) params.set('created_before', new Date(`${createdBefore}T23:59:59`).toISOString());

  return params;
}

export async function getIssues(slug: string, projectId: string, query: string, cursor = ''): Promise<Result> {
  const url = new URLSearchParams(query);
  const params = makeParams(url);
  const address = `/workspaces/${slug}/projects/${projectId}/issues`;
  const view = url.get('view') || 'list';

  let group = 'state';
  if (view === 'list') group = url.get('group_by') || 'state';
  if (view === 'table') group = 'none';

  if (view === 'board') {
    params.set('sort_by', 'sort_order');
    params.set('order', 'asc');
  }

  if (group === 'none') {
    if (cursor) params.set('cursor', cursor);
    const res = await api.get(address, { params });
    const groups = [{ key: null, issues: res.data.data }];
    return { view: view, group: group, groups: groups, cursor: res.data.next_cursor };
  }

  params.set('group_by', group);
  const res = await api.get(address, { params });
  return { view: view, group: group, groups: res.data.groups, cursor: null };
}

export async function getIssue(slug: string, projectId: string, issueId: string) {
  const res = await api.get<Issue>(`/workspaces/${slug}/projects/${projectId}/issues/${issueId}`);
  return res.data;
}

export function toDate(value: string) {
  if (!value) return null;
  return `${value}T00:00:00.000Z`;
}

export async function createIssue(slug: string, projectId: string, data: IssueInput) {
  await api.post(`/workspaces/${slug}/projects/${projectId}/issues`, {
    title: data.title,
    description: data.description || undefined,
    state_id: data.state_id,
    priority: data.priority,
    parent_id: data.parent_id || null,
    start_date: toDate(data.start_date),
    due_date: toDate(data.due_date),
    estimate_points: data.estimate_points ? Number(data.estimate_points) : null,
    assignee_ids: data.assignee_ids,
    label_ids: data.label_ids,
  });
}

export async function changeIssue(slug: string, projectId: string, issueId: string, changes: Changes) {
  await api.patch(`/workspaces/${slug}/projects/${projectId}/issues/${issueId}`, changes);
}

export async function deleteIssue(slug: string, projectId: string, issueId: string) {
  await api.delete(`/workspaces/${slug}/projects/${projectId}/issues/${issueId}`);
}

export async function addAssignee(slug: string, projectId: string, issueId: string, userId: string) {
  await api.post(`/workspaces/${slug}/projects/${projectId}/issues/${issueId}/assignees`, { user_id: userId });
}

export async function removeAssignee(slug: string, projectId: string, issueId: string, userId: string) {
  await api.delete(`/workspaces/${slug}/projects/${projectId}/issues/${issueId}/assignees/${userId}`);
}

export async function addLabel(slug: string, projectId: string, issueId: string, labelId: string) {
  await api.post(`/workspaces/${slug}/projects/${projectId}/issues/${issueId}/labels`, { label_id: labelId });
}

export async function removeLabel(slug: string, projectId: string, issueId: string, labelId: string) {
  await api.delete(`/workspaces/${slug}/projects/${projectId}/issues/${issueId}/labels/${labelId}`);
}
