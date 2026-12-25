'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { errorText } from '@/app/auth/api/axios';
import { Field } from '@/app/ui/field';
import type { Member } from '@/app/workspaces/api/members';
import type { Project } from './api/projects';
import { projectSchema, type ProjectInput } from './schema';

type Props = { project?: Project; members: Member[]; save: (data: ProjectInput) => Promise<void> };

export function ProjectForm({ project, members, save }: Props) {
  const [error, setError] = useState('');

  const { register, handleSubmit, formState } = useForm<ProjectInput>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: project?.name || '',
      identifier: project?.identifier || '',
      description: project?.description || '',
      lead_id: project?.lead_id || '',
    },
  });
  const { errors, isSubmitting } = formState;

  async function onSubmit(data: ProjectInput) {
    try {
      setError('');
      await save(data);
    } catch (error) {
      setError(errorText(error, 'CONFLICT', 'Этот код уже занят'));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <Field label="Название" error={errors.name?.message}>
        <input className="input" placeholder="Сайт школы" {...register('name')} />
      </Field>

      {!project && (
        <Field label="Код для номеров задач" error={errors.identifier?.message}>
          <input
            className="input uppercase placeholder:normal-case"
            placeholder="Например, SITE"
            {...register('identifier')}
          />
        </Field>
      )}

      <Field label="Описание" error={errors.description?.message}>
        <textarea rows={3} className="input h-auto py-2.5" {...register('description')} />
      </Field>

      <Field label="Руководитель">
        <select className="input" {...register('lead_id')}>
          <option value="">Не выбран</option>
          {members.map((member) => (
            <option key={member.user_id} value={member.user_id}>{member.user.display_name}</option>
          ))}
        </select>
      </Field>

      {error && <p className="error">{error}</p>}

      <button className="button w-full" disabled={isSubmitting}>
        {project ? 'Сохранить' : 'Создать проект'}
      </button>
    </form>
  );
}
