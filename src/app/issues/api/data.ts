import { getMembers, type Member } from '@/app/workspaces/api/members';
import { getProject, type Project } from '@/app/projects/api/projects';
import { getLabels, type Label } from '@/app/labels/api/labels';
import { getStates, type State } from '@/app/states/api/states';
import { getIssues, type Issue } from './issues';

export type Data = {
  project: Project;
  states: State[];
  labels: Label[];
  members: Member[];
  issues: Issue[];
  assigneeIds: Record<string, string[]>;
  labelIds: Record<string, string[]>;
};

export async function getData(slug: string, projectId: string): Promise<Data> {
  const project = await getProject(slug, projectId);
  const states = await getStates(slug, projectId);
  const labels = await getLabels(slug, projectId);
  const members = await getMembers(slug);

  const issues: Issue[] = [];
  const assigneeIds: Record<string, string[]> = {};
  const labelIds: Record<string, string[]> = {};

  const people = await getIssues(slug, projectId, 'group_by=assignee&order=desc');
  for (const group of people.groups) {
    for (const issue of group.issues) {
      if (!assigneeIds[issue.id]) {
        assigneeIds[issue.id] = [];
        labelIds[issue.id] = [];
        issues.push(issue);
      }
      if (group.key) assigneeIds[issue.id].push(group.key);
    }
  }

  for (const label of labels) {
    const result = await getIssues(slug, projectId, `label=${label.id}&order=desc`);
    for (const group of result.groups) {
      for (const issue of group.issues) {
        if (labelIds[issue.id]) labelIds[issue.id].push(label.id);
      }
    }
  }

  return { project, states, labels, members, issues, assigneeIds, labelIds };
}
