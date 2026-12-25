'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Avatar } from '@/app/ui/avatar';
import { Field } from '@/app/ui/field';
import { UserMenu } from '@/app/ui/user-menu';
import { updateMe } from '../api/auth';
import { errorText } from '../api/axios';
import { profileSchema, type ProfileInput } from '../schema';
import { useUser } from '../use-user';
import { PasswordForm } from './password-form';

export default function ProfilePage() {
  const { user, setUser } = useUser();
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const { register, handleSubmit, formState } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    values: { display_name: user?.display_name || '', avatar_url: user?.avatar_url || '' },
  })
  const { errors } = formState

  async function onSubmit(data: ProfileInput) {
    try {
      const newUser = await updateMe(data);
      setUser(newUser);
      setMessage('Сохранено');
    } catch (error) {
      setMessage(errorText(error));
    }
  }

  if (!user) return <p className="p-10">Загрузка…</p>;

  return (
    <>
      <header className="flex h-13 items-center border-b border-line bg-panel px-4">
        <Link href="/workspaces" className="font-semibold hover:underline">Назад к командам</Link>
        <UserMenu user={user} setUser={setUser} />
      </header>

      <main className="mx-auto max-w-md space-y-10 p-10">
        <header className="flex items-center gap-4">
          <Avatar user={user} className="size-16 text-2xl" />
          <div>
            <h1 className="text-3xl font-semibold break-words">{user.display_name}</h1>
            <p className="text-muted">{user.email}</p>
          </div>
        </header>

        <section>
          <p className="font-medium">Ваш ID</p>
          <p className="mt-1 text-sm text-muted">{user.id}</p>
          <button className="link cursor-pointer" onClick={() => {   navigator.clipboard.writeText(user.id);   setCopied(true); }}>
            {copied ? 'Скопировано' : 'Скопировать'}
          </button>
        </section>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <Field label="Имя" error={errors.display_name?.message}>
            <input className="input" {...register('display_name')} />
          </Field>

          <Field label="Ссылка на картинку" error={errors.avatar_url?.message}>
            <input className="input" {...register('avatar_url')} />
          </Field>

          <button className="button">Сохранить</button>
          {message && <p>{message}</p>}
        </form>
        <PasswordForm />
      </main>
    </>
  )
}