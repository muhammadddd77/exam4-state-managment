import Link from 'next/link';
import { useParams } from 'next/navigation';
import type { Member } from '@/app/workspaces/api/members';
import type { Project } from './api/projects';

type Props = { project: Project; lead?: Member };

export function ProjectCard({ project, lead }: Props) {
  const { workspaceSlug } = useParams<{ workspaceSlug: string }>();

  let link = `/issues/${workspaceSlug}/${project.id}`;
  if (project.is_archived) link = `/projects/${workspaceSlug}/${project.id}/settings`;

  return (
    <Link
      href={link}
      className="flex min-h-44 flex-col rounded-xl border border-line p-5 hover:bg-panel"
    >
      <p className="text-sm text-muted">{project.identifier}</p>
      <h2 className="mt-1 text-lg font-semibold break-words">{project.name}</h2>
      <p className="mt-2 line-clamp-2 text-sm break-words text-muted">{project.description || 'Без описания'}</p>
      {lead && <p className="mt-auto truncate pt-4 text-sm">Руководитель: {lead.user.display_name}</p>}
    </Link>
  );
}
