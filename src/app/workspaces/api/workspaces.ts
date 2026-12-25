import { api } from '@/app/auth/api/axios';
import type { WorkspaceInput } from '../schema';

export type Workspace = {
  id: string;
  name: string;
  slug: string;
};

export async function getWorkspaces() {
  const res = await api.get<Workspace[]>('/workspaces');
  return res.data;
}

export async function getWorkspace(slug: string) {
  const res = await api.get<Workspace>(`/workspaces/${slug}`);
  return res.data;
}

export async function createWorkspace(data: WorkspaceInput) {
  const res = await api.post<Workspace>('/workspaces', data);
  return res.data;
}

export async function updateWorkspace(slug: string, data: WorkspaceInput) {
  const res = await api.patch<Workspace>(`/workspaces/${slug}`, data);
  return res.data;
}

export async function deleteWorkspace(slug: string) {
  await api.delete(`/workspaces/${slug}`);
}
