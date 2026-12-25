'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { LogOut, Trash2 } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { errorText } from '@/app/auth/api/axios';
import { useUser } from '@/app/auth/use-user';
import { Field } from '@/app/ui/field';
import { getMembers, getRole, isAdmin, leaveWorkspace, type Member } from '../../api/members';
import { deleteWorkspace, getWorkspace, updateWorkspace, type Workspace } from '../../api/workspaces';
import { workspaceSchema, type WorkspaceInput } from '../../schema';

export default function SettingsPage() {
  const router = useRouter();
  const { workspaceSlug } = useParams<{ workspaceSlug: string }>();
  const { user } = useUser();
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [error, setError] = useState('');

  const myRole = getRole(members, user);

  const { register, handleSubmit, formState } = useForm<WorkspaceInput>({
    resolver: zodResolver(workspaceSchema),
    values: { name: workspace?.name || '', slug: workspace?.slug || '' },
  });
  const { errors, isSubmitting } = formState;

  useEffect(() => {
    getWorkspace(workspaceSlug)
      .then((data) => setWorkspace(data))
      .catch((error) => setError(errorText(error, 'NOT_FOUND', 'Команда не найдена')));
    getMembers(workspaceSlug)
      .then((data) => setMembers(data))
      .catch(() => setMembers([]));
  }, [workspaceSlug]);

  async function onSubmit(data: WorkspaceInput) {
    try {
      setError('');
      const newWorkspace = await updateWorkspace(workspaceSlug, data);
      router.push(`/workspaces/${newWorkspace.slug}`);
    } catch (error) {
      setError(errorText(error, 'CONFLICT', 'Этот адрес уже занят'));
    }
  }

  async function remove() {
    if (!confirm('Удалить команду вместе с проектами и задачами? Вернуть её будет нельзя.')) return;
    try {
      await deleteWorkspace(workspaceSlug);
      router.push('/workspaces');
    } catch (error) {
      setError(errorText(error));
    }
  }

  async function leave() {
    if (!confirm('Выйти из команды? Вернуться можно будет только по новому приглашению.')) return;
    try {
      await leaveWorkspace(workspaceSlug);
      router.push('/workspaces');
    } catch (error) {
      setError(errorText(error));
    }
  }

  if (!workspace || !myRole) return <p className="p-6">{error || 'Загрузка…'}</p>;

  return (
    <>
      <h1 className="title">Настройки команды</h1>

      <div className="mx-auto max-w-xl p-6">
        {error && <p className="error mb-6">{error}</p>}

        {isAdmin(myRole) && (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mb-12 space-y-5">
            <Field label="Название" error={errors.name?.message}>
              <input className="input" {...register('name')} />
            </Field>

            <Field label="Адрес латинскими буквами" error={errors.slug?.message}>
              <input className="input" {...register('slug')} />
            </Field>

            <button className="button" disabled={isSubmitting}>Сохранить</button>
          </form>
        )}

        {myRole === 'owner' ? (
          <section className="flex items-center gap-6 rounded-xl border border-line p-5">
            <div className="mr-auto">
              <h2 className="font-semibold">Удалить команду</h2>
              <p className="mt-1 text-sm text-muted">Вместе с командой удалятся все её проекты и задачи.</p>
            </div>
            <button onClick={remove} className="button border border-danger bg-ground text-danger">
              <Trash2 size={18} />
              Удалить
            </button>
          </section>
        ) : (
          <section className="flex items-center gap-6 rounded-xl border border-line p-5">
            <div className="mr-auto">
              <h2 className="font-semibold">Выйти из команды</h2>
              <p className="mt-1 text-sm text-muted">Вы больше не увидите её проекты и задачи.</p>
            </div>
            <button onClick={leave} className="button border border-danger bg-ground text-danger">
              <LogOut size={18} />
              Выйти
            </button>
          </section>
        )}
      </div>
    </>
  );
}
