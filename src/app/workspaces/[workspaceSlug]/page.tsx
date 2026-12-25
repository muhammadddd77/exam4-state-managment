'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { errorText } from '@/app/auth/api/axios';
import { useUser } from '@/app/auth/use-user';
import { getProjects, type Project } from '@/app/projects/api/projects';
import { ProjectCard } from '@/app/projects/project-card';

export default function HomePage() {
  const { workspaceSlug } = useParams<{ workspaceSlug: string }>();
  const { user } = useUser();
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [error, setError] = useState('');

  const today = new Date().toLocaleDateString('ru', { weekday: 'long', day: 'numeric', month: 'long' });

  useEffect(() => {
    getProjects(workspaceSlug)
      .then((data) => setProjects(data.filter((project) => !project.is_archived)))
      .catch((error) => setError(errorText(error, 'NOT_FOUND', 'Команда не найдена')));
  }, [workspaceSlug]);

  if (error) return <p className="error m-6">{error}</p>;
  if (!user || !projects) return <p className="p-6">Загрузка…</p>;

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-3xl font-semibold break-words">Здравствуйте, {user.display_name}</h1>
      <p className="mt-1 text-muted">Сегодня {today}</p>

      <h2 className="mt-10 mb-4 text-lg font-semibold">Проекты команды</h2>
      {projects.length === 0 && (
        <p>
          Проектов пока нет. <Link href={`/projects/${workspaceSlug}`} className="link">Открыть проекты</Link>
        </p>
      )}
      <div className="grid grid-cols-3 gap-4">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </div>
  );
}
