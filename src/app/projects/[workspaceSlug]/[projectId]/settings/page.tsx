'use client';

import { Archive, ArchiveRestore, Trash2 } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { errorText } from '@/app/auth/api/axios';
import { useUser } from '@/app/auth/use-user';
import { getMembers, getRole, isAdmin, type Member } from '@/app/workspaces/api/members';
import { archiveProject, deleteProject, getProject, updateProject, type Project } from '../../../api/projects';
import { ProjectForm } from '../../../project-form';
import type { ProjectInput } from '../../../schema';

export default function ProjectSettingsPage() {
  const router = useRouter();
  const { workspaceSlug, projectId } = useParams<{ workspaceSlug: string; projectId: string }>();
  const { user } = useUser();
  const [project, setProject] = useState<Project | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [error, setError] = useState('');

  const canEdit = isAdmin(getRole(members, user));
  const projectsPage = `/projects/${workspaceSlug}`;

  useEffect(() => {
    getProject(workspaceSlug, projectId)
      .then((data) => setProject(data))
      .catch((error) => setError(errorText(error, 'NOT_FOUND', 'Проект не найден')));
    getMembers(workspaceSlug)
      .then((data) => setMembers(data))
      .catch((error) => setError(errorText(error)));

    return () => setProject(null);
  }, [workspaceSlug, projectId]);

  async function save(data: ProjectInput) {
    await updateProject(workspaceSlug, projectId, data);
    router.push(projectsPage);
  }

  async function archive() {
    try {
      await archiveProject(workspaceSlug, projectId, !project?.is_archived);
      router.push(projectsPage);
    } catch (error) {
      setError(errorText(error));
    }
  }

  async function remove() {
    if (!confirm('Удалить проект вместе со всеми задачами? Вернуть его будет нельзя.')) return;
    try {
      await deleteProject(workspaceSlug, projectId);
      router.push(projectsPage);
    } catch (error) {
      setError(errorText(error));
    }
  }

  if (!project || !user || members.length === 0) return <p className="p-6">{error || 'Загрузка…'}</p>;

  if (!canEdit) {
    return (
      <>
        <h1 className="title">{project.name}: настройки</h1>
        <p className="p-6 text-muted">Настройки проекта меняют владелец и админ команды.</p>
      </>
    );
  }

  return (
    <>
      <h1 className="title">{project.name}: настройки</h1>

      <div className="mx-auto max-w-xl p-6">
        {error && <p className="error mb-6">{error}</p>}

        <p className="mb-5 text-muted">Код проекта: {project.identifier}. Поменять его нельзя.</p>
        <ProjectForm project={project} members={members} save={save} />

        <section className="mt-12 flex items-center gap-6 rounded-xl border border-line p-5">
          <div className="mr-auto">
            <h2 className="font-semibold">{project.is_archived ? 'Вернуть из архива' : 'Убрать в архив'}</h2>
            <p className="mt-1 text-sm text-muted">
              {project.is_archived ? 'Проект снова появится в меню.' : 'Проект исчезнет из меню, задачи останутся.'}
            </p>
          </div>
          <button onClick={archive} className="button bg-active text-ink">
            {project.is_archived ? <ArchiveRestore size={18} /> : <Archive size={18} />}
            {project.is_archived ? 'Вернуть' : 'В архив'}
          </button>
        </section>

        <section className="mt-4 flex items-center gap-6 rounded-xl border border-line p-5">
          <div className="mr-auto">
            <h2 className="font-semibold">Удалить проект</h2>
            <p className="mt-1 text-sm text-muted">Все задачи проекта удалятся навсегда.</p>
          </div>
          <button onClick={remove} className="button border border-danger bg-ground text-danger">
            <Trash2 size={18} />
            Удалить
          </button>
        </section>
      </div>
    </>
  );
}
