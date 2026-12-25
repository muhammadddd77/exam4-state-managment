import { api } from '@/app/auth/api/axios';

export type Invite = {
  email: string;
  role: 'admin' | 'member' | 'guest';
  workspace: { name: string; slug: string };
  invited_by: { display_name: string };
};

export async function getInvite(token: string) {
  const res = await api.get<Invite>(`/invites/${token}`);
  return res.data;
}

export async function acceptInvite(token: string) {
  await api.post(`/invites/${token}/accept`);
}
