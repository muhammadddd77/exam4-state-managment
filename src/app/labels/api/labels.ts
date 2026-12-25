import { api } from '@/app/auth/api/axios';
import type { LabelInput } from '../schema';

export type Label = {
  id: string;
  name: string;
  color: string;
};

export async function getLabels(slug: string, projectId: string) {
  const res = await api.get<Label[]>(`/workspaces/${slug}/projects/${projectId}/labels`);
  return res.data;
}

export async function createLabel(slug: string, projectId: string, data: LabelInput) {
  await api.post(`/workspaces/${slug}/projects/${projectId}/labels`, data);
}

export async function updateLabel(slug: string, projectId: string, labelId: string, data: LabelInput) {
  await api.patch(`/workspaces/${slug}/projects/${projectId}/labels/${labelId}`, data);
}

export async function deleteLabel(slug: string, projectId: string, labelId: string) {
  await api.delete(`/workspaces/${slug}/projects/${projectId}/labels/${labelId}`);
}
