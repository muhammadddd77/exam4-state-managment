'use client';

import { ChevronRight, Plus, Users } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { errorText } from '@/app/auth/api/axios';
import { useUser } from '@/app/auth/use-user';
import { UserMenu } from '@/app/ui/user-menu';
import { getWorkspaces, type Workspace } from './api/workspaces';
import { NewWorkspace } from './new-workspace';

export default function WorkspacesPage() {
  const router = useRouter();
  const { user, setUser } = useUser();
  const [workspaces, setWorkspaces] = useState<Workspace[] | null>(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const invite = localStorage.getItem('invite');
    if (invite) router.replace(`/invites/${invite}`);

    getWorkspaces()
      .then((data) => setWorkspaces(data))
      .catch((error) => setError(errorText(error)));

    return () => setWorkspaces(null);
  }, [router]);

  if (!user) return <p className="p-10">Загрузка…</p>;

  return (
    <>
      <header className="flex h-13 items-center border-b border-line bg-panel px-4">
        <p className="text-lg font-semibold">Задачник</p>
        <UserMenu user={user} setUser={setUser} />
      </header>

      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-semibold">Ваши команды</h1>
          <button onClick={() => setOpen(true)} className="button">
            <Plus size={18} />
            Новая команда
          </button>
        </div>

        {error && <p className="error">{error}</p>}

        {workspaces?.length === 0 && (
          <div className="rounded-xl border border-line px-6 py-14 text-center">
            <Users size={36} className="mx-auto mb-4 text-muted" />
            <p className="font-semibold">Команд пока нет</p>
            <p className="mt-1 text-muted">Создайте первую команду, чтобы добавить людей и проекты.</p>
          </div>
        )}

        {workspaces?.map((workspace) => (
          <Link
            key={workspace.id}
            href={`/workspaces/${workspace.slug}`}
            className="flex items-center gap-4 border-b border-line px-2 py-4 hover:bg-panel"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-ink font-semibold text-ground">
              {workspace.name[0].toUpperCase()}
            </span>
            <span className="mr-auto min-w-0">
              <span className="block truncate font-semibold">{workspace.name}</span>
              <span className="block truncate text-sm text-muted">{workspace.slug}</span>
            </span>
            <ChevronRight size={20} className="shrink-0 text-muted" />
          </Link>
        ))}
      </main>

      {open && <NewWorkspace close={() => setOpen(false)} />}
    </>
  );
}
