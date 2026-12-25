'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getMe, type User } from '@/app/auth/api/auth';
import { errorCode, errorText } from '@/app/auth/api/axios';
import { ThemeButton } from '@/app/theme/theme-button';
import { roleNames } from '@/app/workspaces/api/members';
import { acceptInvite, getInvite, type Invite } from '../api/invites';

function inviteError(error: unknown) {
  const code = errorCode(error);
  if (code === 'NOT_FOUND') return 'Приглашение не найдено';
  if (code === 'CONFLICT') return 'Приглашение уже принято';
  if (code === 'GONE') return 'Приглашение устарело, попросите новое';
  if (code === 'FORBIDDEN') return 'Приглашение отправлено на другой email';
  return errorText(error);
}

export default function InvitePage() {
  const router = useRouter();
  const { token } = useParams<{ token: string }>();
  const [invite, setInvite] = useState<Invite | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getInvite(token)
      .then((data) => setInvite(data))
      .catch((error) => setError(inviteError(error)));

    getMe()
      .then((data) => {
        localStorage.removeItem('invite');
        setUser(data);
      })
      .catch(() => localStorage.setItem('invite', token));
  }, [token]);

  async function accept() {
    try {
      await acceptInvite(token);
      router.push(`/workspaces/${invite?.workspace.slug}`);
    } catch (error) {
      setError(inviteError(error));
    }
  }

  return (
    <main className="flex min-h-screen flex-col px-6 py-5">
      <header className="flex items-center justify-between">
        <Link href="/workspaces" className="text-lg font-semibold">Задачник</Link>
        <ThemeButton />
      </header>

      <section className="m-auto w-[440px]">
        <h1 className="mb-6 text-3xl font-semibold">Приглашение в команду</h1>

        {!invite && !error && <p>Загрузка…</p>}
        {error && <p className="error mb-6">{error}</p>}

        {invite && !error && (
          <>
            <p className="text-lg">
              {invite.invited_by.display_name} зовёт вас в команду <b>{invite.workspace.name}</b>.
            </p>
            <p className="mt-2 mb-8 text-muted">
              Роль: {roleNames[invite.role]}. Приглашение для {invite.email}.
            </p>

            {user ? (
              <button onClick={accept} className="button w-full">Принять</button>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link href="/auth/login" className="button">Войти</Link>
                <Link href="/auth/register" className="button bg-active text-ink">Регистрация</Link>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
