'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { errorText } from '@/app/auth/api/axios';
import { Field } from '@/app/ui/field';
import { Modal } from '@/app/ui/modal';
import { addMember, type Member } from './api/members';
import { memberSchema, type MemberInput } from './schema';

type Props = { close: () => void; members: Member[]; setMembers: (members: Member[]) => void };

export function AddMember({ close, members, setMembers }: Props) {
  const { workspaceSlug } = useParams<{ workspaceSlug: string }>();
  const [error, setError] = useState('');

  const { register, handleSubmit, formState } = useForm<MemberInput>({
    resolver: zodResolver(memberSchema),
    defaultValues: { role: 'member' },
  });
  const { errors, isSubmitting } = formState;

  async function onSubmit(data: MemberInput) {
    const found = members.find((member) => member.user_id === data.user_id);
    if (found) {
      setError('Этот человек уже в команде');
      return;
    }

    try {
      setError('');
      const member = await addMember(workspaceSlug, data);
      setMembers([...members, member]);
      close();
    } catch (error) {
      setError(errorText(error, 'NOT_FOUND', 'Человек с таким ID не найден'));
    }
  }

  return (
    <Modal title="Добавить по ID" close={close}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <p className="text-sm text-muted">Человек копирует свой ID на странице «Настройки профиля».</p>

        <Field label="ID человека" error={errors.user_id?.message}>
          <input className="input" {...register('user_id')} />
        </Field>

        <Field label="Роль">
          <select className="input" {...register('role')}>
            <option value="admin">Админ</option>
            <option value="member">Участник</option>
            <option value="guest">Гость</option>
          </select>
        </Field>

        {error && <p className="error">{error}</p>}

        <button className="button w-full" disabled={isSubmitting}>Добавить</button>
      </form>
    </Modal>
  );
}
