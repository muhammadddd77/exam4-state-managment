import { api } from '@/app/auth/api/axios';

export type Comment = {
  id: string;
  body: string;
  parent_comment_id: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  author: { id: string; display_name: string; avatar_url: string | null };
};

export async function getComments(slug: string, projectId: string, issueId: string) {
  const res = await api.get<Comment[]>(`/workspaces/${slug}/projects/${projectId}/issues/${issueId}/comments`);
  return res.data;
}

export async function createComment(
  slug: string,
  projectId: string,
  issueId: string,
  body: string,
  parentId: string | null,
) {
  await api.post(`/workspaces/${slug}/projects/${projectId}/issues/${issueId}/comments`, {
    body: body,
    parent_comment_id: parentId,
  });
}

export async function updateComment(
  slug: string,
  projectId: string,
  issueId: string,
  commentId: string,
  body: string,
) {
  await api.patch(`/workspaces/${slug}/projects/${projectId}/issues/${issueId}/comments/${commentId}`, { body });
}

export async function deleteComment(slug: string, projectId: string, issueId: string, commentId: string) {
  await api.delete(`/workspaces/${slug}/projects/${projectId}/issues/${issueId}/comments/${commentId}`);
}
