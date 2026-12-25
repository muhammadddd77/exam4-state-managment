'use client';

import { Crown, Link2, Trash2, UserPlus } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { errorText } from '@/app/auth/api/axios';
import { useUser } from '@/app/auth/use-user';
import { Avatar } from '@/app/ui/avatar';
import {
  changeRole,
  getMembers,
  getRole,
  isAdmin,
  removeMember,
  roleNames,
  transferOwnership,
  type Member,
} from '../../api/members';
import { AddMember } from '../../add-member';
import { InviteMember } from '../../invite-member';

export default function MembersPage() {
  const { workspaceSlug } = useParams<{ workspaceSlug: string }>();
  const { user } = useUser();
  const [members, setMembers] = useState<Member[]>([]);
  const [error, setError] = useState('');
  const [modal, setModal] = useState('');

  const myRole = getRole(members, user);
  const canEdit = isAdmin(myRole);

  useEffect(() => {
    getMembers(workspaceSlug)
      .then((data) => setMembers(data))
      .catch((error) => setError(errorText(error)));
  }, [workspaceSlug]);

  async function save(request: Promise<void>) {
    try {
      setError('');
      await request;
      const data = await getMembers(workspaceSlug);
      setMembers(data);
    } catch (error) {
      setError(errorText(error));
    }
  }

  function remove(member: Member) {
    if (!confirm(`Убрать из команды: ${member.user.display_name}?`)) return;
    save(removeMember(workspaceSlug, member.user_id));
  }

  function makeOwner(member: Member) {
    if (!confirm(`Новый владелец: ${member.user.display_name}. Вы станете админом. Передать?`)) return;
    save(transferOwnership(workspaceSlug, member.user_id));
  }

  if (!myRole) return <p className="p-6">{error || 'Загрузка…'}</p>;

  return (
    <>
      <h1 className="title">Участники</h1>

      <div className="mx-auto max-w-4xl p-6">
        {canEdit && (
          <div className="mb-6 flex justify-end gap-3">
            <button onClick={() => setModal('add')} className="button bg-active text-ink">
              <UserPlus size={18} />
              Добавить по ID
            </button>
            <button onClick={() => setModal('invite')} className="button">
              <Link2 size={18} />
              Пригласить
            </button>
          </div>
        )}

        {error && <p className="error mb-6">{error}</p>}

        {members.map((member) => {
          const isMe = member.user_id === user?.id;
          const canChange = canEdit && !isMe && member.role !== 'owner';

          return (
            <div key={member.user_id} className="flex min-h-18 items-center gap-4 border-b border-line px-2 py-3">
              <Avatar user={member.user} className="size-10 shrink-0" />

              <div className="mr-auto min-w-0">
                <p className="truncate font-semibold">
                  {member.user.display_name}
                  {isMe && ' (вы)'}
                </p>
                <p className="truncate text-sm text-muted">{member.user.email}</p>
              </div>

              {!canChange && <p className="text-sm">{roleNames[member.role]}</p>}

              {canChange && (
                <select
                  aria-label={`Роль: ${member.user.display_name}`}
                  value={member.role}
                  onChange={(event) => save(changeRole(workspaceSlug, member.user_id, event.target.value))}
                  className="h-9 cursor-pointer rounded-lg border border-line bg-ground px-2 text-sm"
                >
                  <option value="admin">Админ</option>
                  <option value="member">Участник</option>
                  <option value="guest">Гость</option>
                </select>
              )}

              {canChange && myRole === 'owner' && (
                <button onClick={() => makeOwner(member)} title="Сделать владельцем" className="icon-button">
                  <Crown size={18} />
                </button>
              )}

              {canChange && (
                <button onClick={() => remove(member)} title="Убрать из команды" className="icon-button text-danger">
                  <Trash2 size={18} />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {modal === 'add' && <AddMember close={() => setModal('')} members={members} setMembers={setMembers} />}
      {modal === 'invite' && <InviteMember close={() => setModal('')} />}
    </>
  );
}
