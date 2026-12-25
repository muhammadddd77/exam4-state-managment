import { api } from '@/app/auth/api/axios';

export type Relation = {
  id: string;
  related_issue: { id: string; sequence_id: number; title: string; project_id: string };
};

export type RelationGroups = {
  blocks: Relation[];
  blocked_by: Relation[];
  relates_to: Relation[];
  duplicates: Relation[];
};

export async function getRelations(slug: string, projectId: string, issueId: string) {
  const res = await api.get<RelationGroups>(`/workspaces/${slug}/projects/${projectId}/issues/${issueId}/relations`);
  return res.data;
}

export async function createRelation(
  slug: string,
  projectId: string,
  issueId: string,
  type: string,
  relatedId: string,
) {
  await api.post(`/workspaces/${slug}/projects/${projectId}/issues/${issueId}/relations`, {
    relation_type: type,
    related_issue_id: relatedId,
  });
}

export async function deleteRelation(slug: string, projectId: string, issueId: string, relationId: string) {
  await api.delete(`/workspaces/${slug}/projects/${projectId}/issues/${issueId}/relations/${relationId}`);
}
