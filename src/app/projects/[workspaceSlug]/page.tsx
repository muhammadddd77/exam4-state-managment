'use client';

import { FolderKanban, Plus } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { errorText } from '@/app/auth/api/axios';
import { useUser } from '@/app/auth/use-user';
import { Modal } from '@/app/ui/modal';
import { getMembers, getRole, isAdmin, type Member } from '@/app/workspaces/api/members';
import { createProject, getProjects, type Project } from '../api/projects';
import { ProjectCard } from '../project-card';
import { ProjectForm } from '../project-form';
import type { ProjectInput } from '../schema';

export default function ProjectsPage() {
  const router = useRouter();
  const { workspaceSlug } = useParams<{ workspaceSlug: string }>();
  const { user } = useUser();
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);

  const canEdit = isAdmin(getRole(members, user));
  const active = projects?.filter((project) => !project.is_archived) || [];
  const archived = projects?.filter((project) => project.is_archived) || [];

  useEffect(() => {
    getProjects(workspaceSlug)
      .then((data) => setProjects(data))
      .catch((error) => setError(errorText(error)));
    getMembers(workspaceSlug)
      .then((data) => setMembers(data))
      .catch(() => setMembers([]));
  }, [workspaceSlug]);

  async function create(data: ProjectInput) {
    const project = await createProject(workspaceSlug, data);
    setOpen(false);
    router.push(`/issues/${workspaceSlug}/${project.id}`);
  }

  function cards(list: Project[]) {
    return (
      <div className="grid grid-cols-3 gap-4">
        {list.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            lead={members.find((member) => member.user_id === project.lead_id)}
          />
        ))}
      </div>
    );
  }

  if (!projects) return <p className="p-6">{error || 'Загрузка…'}</p>;

  return (
    <>
      <header className="title justify-between">
        <h1>Проекты</h1>
        {canEdit && (
          <button onClick={() => setOpen(true)} className="button h-9 px-4 text-sm">
            <Plus size={16} />
            Новый проект
          </button>
        )}
      </header>

      <div className="p-6">
        {active.length === 0 && (
          <div className="py-16 text-center">
            <FolderKanban size={36} className="mx-auto mb-4 text-muted" />
            <p className="font-semibold">Проектов пока нет</p>
            <p className="mt-1 text-muted">В проекте лежат задачи, спринты и модули.</p>
          </div>
        )}
        {cards(active)}

        {archived.length > 0 && <h2 className="mt-10 mb-4 text-lg font-semibold">В архиве</h2>}
        {cards(archived)}
      </div>

      {open && (
        <Modal title="Новый проект" close={() => setOpen(false)}>
          <ProjectForm members={members} save={create} />
        </Modal>
      )}
    </>
  );
}
