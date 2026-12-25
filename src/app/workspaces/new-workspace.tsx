'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { errorText } from '@/app/auth/api/axios';
import { Field } from '@/app/ui/field';
import { Modal } from '@/app/ui/modal';
import { createWorkspace } from './api/workspaces';
import { workspaceSchema, type WorkspaceInput } from './schema';

export function NewWorkspace({ close }: { close: () => void }) {
  const router = useRouter();
  const [error, setError] = useState('');

  const { register, handleSubmit, formState } = useForm<WorkspaceInput>({
    resolver: zodResolver(workspaceSchema),
  });
  const { errors, isSubmitting } = formState;

  async function onSubmit(data: WorkspaceInput) {
    try {
      setError('');
      const workspace = await createWorkspace(data);
      close();
      router.push(`/workspaces/${workspace.slug}`);
    } catch (error) {
      setError(errorText(error, 'CONFLICT', 'Этот адрес уже занят'));
    }
  }

  return (
    <Modal title="Новая команда" close={close}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Field label="Название" error={errors.name?.message}>
          <input className="input" placeholder="Моя команда" {...register('name')} />
        </Field>

        <Field label="Адрес латинскими буквами" error={errors.slug?.message}>
          <input className="input" placeholder="my-team" {...register('slug')} />
        </Field>

        {error && <p className="error">{error}</p>}

        <button className="button w-full" disabled={isSubmitting}>Создать команду</button>
      </form>
    </Modal>
  );
}
