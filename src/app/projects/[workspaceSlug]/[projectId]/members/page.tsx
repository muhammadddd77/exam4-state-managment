'use client';

import { Trash2, UserPlus } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { errorText } from '@/app/auth/api/axios';
import { useUser } from '@/app/auth/use-user';
import { Avatar } from '@/app/ui/avatar';
import { getMembers, getRole, isAdmin, type Member } from '@/app/workspaces/api/members';
import {
  addProjectMember,
  getProject,
  getProjectMembers,
  removeProjectMember,
  type Project,
  type ProjectMember,
} from '../../../api/projects';

const roleNames = { admin: 'Админ', member: 'Участник', viewer: 'Зритель' };

export default function ProjectMembersPage() {
  const { workspaceSlug, projectId } = useParams<{ workspaceSlug: string; projectId: string }>();
  const { user } = useUser();
  const [project, setProject] = useState<Project | null>(null);
  const [team, setTeam] = useState<Member[]>([]);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [userId, setUserId] = useState('');
  const [role, setRole] = useState('member');
  const [error, setError] = useState('');

  const canEdit = isAdmin(getRole(team, user));

  const ids = members.map((member) => member.user_id);
  const others = team.filter((person) => !ids.includes(person.user_id));

  useEffect(() => {
    getProject(workspaceSlug, projectId)
      .then((data) => setProject(data))
      .catch((error) => setError(errorText(error, 'NOT_FOUND', 'Проект не найден')));
    getProjectMembers(workspaceSlug, projectId)
      .then((data) => setMembers(data))
      .catch(() => setMembers([]));
    getMembers(workspaceSlug)
      .then((data) => setTeam(data))
      .catch(() => setTeam([]));
  }, [workspaceSlug, projectId]);

  async function save(request: Promise<void>) {
    try {
      setError('');
      await request;
      const data = await getProjectMembers(workspaceSlug, projectId);
      setMembers(data);
      setUserId('');
    } catch (error) {
      setError(errorText(error));
    }
  }

  function add() {
    save(addProjectMember(workspaceSlug, projectId, userId, role));
  }

  function remove(member: ProjectMember) {
    if (!confirm(`Убрать из проекта: ${member.user.display_name}?`)) return;
    save(removeProjectMember(workspaceSlug, projectId, member.user_id));
  }

  if (!project) return <p className="p-6">{error || 'Загрузка…'}</p>;

  return (
    <>
      <h1 className="title">{project.name}: участники</h1>

      <div className="mx-auto max-w-4xl p-6">
        {error && <p className="error mb-6">{error}</p>}

        {canEdit && others.length > 0 && (
          <div className="mb-6 flex items-center gap-3">
            <select
              aria-label="Человек"
              value={userId}
              onChange={(event) => setUserId(event.target.value)}
              className="input mt-0"
            >
              <option value="">Выберите человека из команды</option>
              {others.map((person) => (
                <option key={person.user_id} value={person.user_id}>{person.user.display_name}</option>
              ))}
            </select>
            <select
              aria-label="Роль"
              value={role}
              onChange={(event) => setRole(event.target.value)}
              className="input mt-0 w-44"
            >
              <option value="admin">Админ</option>
              <option value="member">Участник</option>
              <option value="viewer">Зритель</option>
            </select>
            <button onClick={add} disabled={!userId} className="button">
              <UserPlus size={18} />
              Добавить
            </button>
          </div>
        )}

        {members.length === 0 && <p className="text-muted">В проекте пока никого нет.</p>}

        {members.map((member) => (
          <div key={member.user_id} className="flex min-h-18 items-center gap-4 border-b border-line px-2 py-3">
            <Avatar user={member.user} className="size-10 shrink-0" />
            <div className="mr-auto min-w-0">
              <p className="truncate font-semibold">
                {member.user.display_name}
                {member.user_id === user?.id && ' (вы)'}
              </p>
              <p className="truncate text-sm text-muted">{member.user.email}</p>
            </div>
            <p className="text-sm">{roleNames[member.role]}</p>
            {canEdit && (
              <button onClick={() => remove(member)} title="Убрать из проекта" className="icon-button text-danger">
                <Trash2 size={18} />
              </button>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
