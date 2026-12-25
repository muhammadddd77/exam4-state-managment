import type { User } from '@/app/auth/api/auth';
import { api } from '@/app/auth/api/axios';
import type { InviteInput, MemberInput } from '../schema';

export type Member = {
  user_id: string;
  role: 'owner' | 'admin' | 'member' | 'guest';
  user: User;
};

export const roleNames = {
  owner: 'Владелец',
  admin: 'Админ',
  member: 'Участник',
  guest: 'Гость',
};

export function getRole(members: Member[], user: User | null) {
  const me = members.find((member) => member.user_id === user?.id);
  if (me) return me.role;
  return '';
}

export function isAdmin(role: string) {
  return role === 'owner' || role === 'admin';
}

export async function getMembers(slug: string) {
  const res = await api.get<Member[]>(`/workspaces/${slug}/members`);
  return res.data;
}

export async function addMember(slug: string, data: MemberInput) {
  const res = await api.post<Member>(`/workspaces/${slug}/members`, data);
  return res.data;
}

export async function changeRole(slug: string, userId: string, role: string) {
  await api.patch(`/workspaces/${slug}/members/${userId}`, { role });
}

export async function removeMember(slug: string, userId: string) {
  await api.delete(`/workspaces/${slug}/members/${userId}`);
}

export async function inviteMember(slug: string, data: InviteInput) {
  const res = await api.post<{ token: string }>(`/workspaces/${slug}/members/invite`, data);
  return res.data.token;
}

export async function leaveWorkspace(slug: string) {
  await api.post(`/workspaces/${slug}/leave`);
}

export async function transferOwnership(slug: string, userId: string) {
  await api.post(`/workspaces/${slug}/transfer-ownership`, { user_id: userId });
}
