import { api } from '@/app/auth/api/axios';
import type { StateInput } from '../schema';

export type State = {
  id: string;
  name: string;
  color: string;
  group: string;
  order: number;
  is_default: boolean;
};

export const groups = [
  { id: 'backlog', name: 'Отложено' },
  { id: 'unstarted', name: 'К выполнению' },
  { id: 'started', name: 'В работе' },
  { id: 'completed', name: 'Готово' },
  { id: 'cancelled', name: 'Отменено' },
];

export async function getStates(slug: string, projectId: string) {
  const res = await api.get<State[]>(`/workspaces/${slug}/projects/${projectId}/states`);
  return res.data;
}

export async function createState(slug: string, projectId: string, data: StateInput, order: number) {
  await api.post(`/workspaces/${slug}/projects/${projectId}/states`, { ...data, order });
}

export async function updateState(slug: string, projectId: string, stateId: string, data: Partial<State>) {
  await api.patch(`/workspaces/${slug}/projects/${projectId}/states/${stateId}`, data);
}

export async function deleteState(slug: string, projectId: string, stateId: string, newStateId: string) {
  await api.delete(`/workspaces/${slug}/projects/${projectId}/states/${stateId}`, {
    data: { transfer_to_state_id: newStateId },
  });
}
