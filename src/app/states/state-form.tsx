'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { errorText } from '@/app/auth/api/axios';
import { Field } from '@/app/ui/field';
import { Modal } from '@/app/ui/modal';
import { createState, groups, updateState, type State } from './api/states';
import { stateSchema, type StateInput } from './schema';

type Props = {
  state: State | null;
  group: string;
  states: State[];
  close: () => void;
  reload: () => Promise<void>;
};

export function StateForm({ state, group, states, close, reload }: Props) {
  const { workspaceSlug, projectId } = useParams<{ workspaceSlug: string; projectId: string }>();
  const [error, setError] = useState('');

  const { register, handleSubmit, formState } = useForm<StateInput>({
    resolver: zodResolver(stateSchema),
    defaultValues: {
      name: state?.name || '',
      color: state?.color || '#3b82f6',
      group: state?.group || group,
      is_default: state?.is_default || false,
    },
  });
  const { errors, isSubmitting } = formState;

  async function clearDefault() {
    for (const item of states) {
      if (item.is_default && item.id !== state?.id) {
        await updateState(workspaceSlug, projectId, item.id, { is_default: false });
      }
    }
  }

  async function onSubmit(data: StateInput) {
    try {
      setError('');
      if (state) {
        await updateState(workspaceSlug, projectId, state.id, data);
      } else {
        const last = states[states.length - 1];
        const order = last ? last.order + 1 : 0;
        await createState(workspaceSlug, projectId, data, order);
      }
      if (data.is_default) await clearDefault();
      await reload();
      close();
    } catch (error) {
      setError(errorText(error));
    }
  }

  return (
    <Modal title={state ? 'Изменить статус' : 'Новый статус'} close={close}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Field label="Название" error={errors.name?.message}>
          <input className="input" placeholder="На проверке" {...register('name')} />
        </Field>

        <Field label="Группа">
          <select className="input" {...register('group')}>
            {groups.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </Field>

        <Field label="Цвет">
          <input type="color" className="input cursor-pointer p-1.5" {...register('color')} />
        </Field>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register('is_default')} />
          Ставить новым задачам по умолчанию
        </label>

        {error && <p className="error">{error}</p>}

        <button className="button w-full" disabled={isSubmitting}>{state ? 'Сохранить' : 'Добавить статус'}</button>
      </form>
    </Modal>
  );
}
