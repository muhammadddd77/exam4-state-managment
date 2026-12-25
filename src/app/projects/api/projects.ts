import type { User } from '@/app/auth/api/auth';
import { api } from '@/app/auth/api/axios';
import type { ProjectInput } from '../schema';

export type Project = {
  id: string;
  name: string;
  identifier: string;
  description: string | null;
  lead_id: string | null;
  is_archived: boolean;
};

export type ProjectMember = {
  user_id: string;
  role: 'admin' | 'member' | 'viewer';
  user: User;
};

export async function getProjects(slug: string) {
  const res = await api.get<Project[]>(`/workspaces/${slug}/projects`);
  return res.data;
}

export async function getProject(slug: string, projectId: string) {
  const res = await api.get<Project>(`/workspaces/${slug}/projects/${projectId}`);
  return res.data;
}

export async function createProject(slug: string, data: ProjectInput) {
  const res = await api.post<Project>(`/workspaces/${slug}/projects`, {
    name: data.name,
    identifier: data.identifier,
    description: data.description,
    lead_id: data.lead_id || null,
  });
  return res.data;
}

export async function updateProject(slug: string, projectId: string, data: ProjectInput) {
  await api.patch(`/workspaces/${slug}/projects/${projectId}`, {
    name: data.name,
    description: data.description,
    lead_id: data.lead_id || null,
  });
}

export async function archiveProject(slug: string, projectId: string, is_archived: boolean) {
  await api.patch(`/workspaces/${slug}/projects/${projectId}`, { is_archived });
}

export async function deleteProject(slug: string, projectId: string) {
  await api.delete(`/workspaces/${slug}/projects/${projectId}`);
}

export async function getProjectMembers(slug: string, projectId: string) {
  const res = await api.get<ProjectMember[]>(`/workspaces/${slug}/projects/${projectId}/members`);
  return res.data;
}

export async function addProjectMember(slug: string, projectId: string, userId: string, role: string) {
  await api.post(`/workspaces/${slug}/projects/${projectId}/members`, { user_id: userId, role });
}

export async function removeProjectMember(slug: string, projectId: string, userId: string) {
  await api.delete(`/workspaces/${slug}/projects/${projectId}/members/${userId}`);
}
