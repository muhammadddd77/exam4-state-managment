'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Copy } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { errorText } from '@/app/auth/api/axios';
import { Field } from '@/app/ui/field';
import { Modal } from '@/app/ui/modal';
import { inviteMember } from './api/members';
import { inviteSchema, type InviteInput } from './schema';

export function InviteMember({ close }: { close: () => void }) {
  const { workspaceSlug } = useParams<{ workspaceSlug: string }>();
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const { register, handleSubmit, formState } = useForm<InviteInput>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { role: 'member' },
  });
  const { errors, isSubmitting } = formState;

  async function onSubmit(data: InviteInput) {
    try {
      setError('');
      const token = await inviteMember(workspaceSlug, data);
      setLink(`${window.location.origin}/invites/${token}`);
    } catch (error) {
      setError(errorText(error, 'CONFLICT', 'Этот человек уже в команде'));
    }
  }

  function copy() {
    navigator.clipboard.writeText(link);
    setCopied(true);
  }

  if (link) {
    return (
      <Modal title="Приглашение готово" close={close}>
        <p className="mb-4">Отправьте эту ссылку человеку. Она работает 7 дней.</p>
        <p className="mb-5 rounded-lg bg-panel p-3 text-sm break-all">{link}</p>
        <button onClick={copy} className="button w-full">
          <Copy size={18} />
          {copied ? 'Скопировано' : 'Скопировать ссылку'}
        </button>
      </Modal>
    );
  }

  return (
    <Modal title="Пригласить в команду" close={close}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Field label="Email человека" error={errors.email?.message}>
          <input type="email" className="input" {...register('email')} />
        </Field>

        <Field label="Роль">
          <select className="input" {...register('role')}>
            <option value="admin">Админ</option>
            <option value="member">Участник</option>
            <option value="guest">Гость</option>
          </select>
        </Field>

        {error && <p className="error">{error}</p>}

        <button className="button w-full" disabled={isSubmitting}>Создать ссылку</button>
      </form>
    </Modal>
  );
}
