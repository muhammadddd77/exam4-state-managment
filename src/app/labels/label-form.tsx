'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { errorText } from '@/app/auth/api/axios';
import { Field } from '@/app/ui/field';
import { Modal } from '@/app/ui/modal';
import { createLabel, updateLabel, type Label } from './api/labels';
import { labelSchema, type LabelInput } from './schema';

type Props = { label: Label | null; close: () => void; reload: () => Promise<void> };

export function LabelForm({ label, close, reload }: Props) {
  const { workspaceSlug, projectId } = useParams<{ workspaceSlug: string; projectId: string }>();
  const [error, setError] = useState('');

  const { register, handleSubmit, formState } = useForm<LabelInput>({
    resolver: zodResolver(labelSchema),
    defaultValues: { name: label?.name || '', color: label?.color || '#ef4444' },
  });
  const { errors, isSubmitting } = formState;

  async function onSubmit(data: LabelInput) {
    try {
      setError('');
      if (label) {
        await updateLabel(workspaceSlug, projectId, label.id, data);
      } else {
        await createLabel(workspaceSlug, projectId, data);
      }
      await reload();
      close();
    } catch (error) {
      setError(errorText(error));
    }
  }

  return (
    <Modal title={label ? 'Изменить метку' : 'Новая метка'} close={close}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Field label="Название" error={errors.name?.message}>
          <input className="input" placeholder="Ошибка" {...register('name')} />
        </Field>

        <Field label="Цвет">
          <input type="color" className="input cursor-pointer p-1.5" {...register('color')} />
        </Field>

        {error && <p className="error">{error}</p>}

        <button className="button w-full" disabled={isSubmitting}>{label ? 'Сохранить' : 'Добавить метку'}</button>
      </form>
    </Modal>
  );
}
