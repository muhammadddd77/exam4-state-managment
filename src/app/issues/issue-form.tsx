'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { errorText } from '@/app/auth/api/axios';
import { Field } from '@/app/ui/field';
import { Modal } from '@/app/ui/modal';
import type { Data } from './api/data';
import { createIssue } from './api/issues';
import { priorities } from './priority';
import { issueSchema, type IssueInput } from './schema';

type Props = {
  stateId: string;
  data: Data;
  close: () => void;
  reload: () => void;
};

export function IssueForm({ stateId, data, close, reload }: Props) {
  const { workspaceSlug, projectId } = useParams<{ workspaceSlug: string; projectId: string }>();
  const [error, setError] = useState('');

  const parents = data.issues.filter((item) => !item.parent_id);

  const { register, handleSubmit, formState } = useForm<IssueInput>({
    resolver: zodResolver(issueSchema),
    defaultValues: {
      title: '',
      description: '',
      state_id: stateId,
      priority: 'none',
      parent_id: '',
      start_date: '',
      due_date: '',
      estimate_points: '',
      assignee_ids: [],
      label_ids: [],
    },
  });
  const { errors, isSubmitting } = formState;

  async function onSubmit(input: IssueInput) {
    try {
      setError('');
      await createIssue(workspaceSlug, projectId, input);
      reload();
      close();
    } catch (error) {
      setError(errorText(error));
    }
  }

  return (
    <Modal title="Новая задача" close={close} wide>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="grid grid-cols-[1fr_280px] gap-8">
          <div className="min-w-0 space-y-5">
            <Field label="Название" error={errors.title?.message}>
              <input className="input" placeholder="Что нужно сделать" {...register('title')} />
            </Field>

            <Field label="Описание" error={errors.description?.message}>
              <textarea rows={7} className="input h-auto py-2.5" {...register('description')} />
            </Field>

            <div>
              <p className="mb-2 font-medium">Исполнители</p>
              <div className="flex max-h-32 flex-wrap gap-2 overflow-y-auto p-0.5">
                {data.members.map((member) => (
                  <label key={member.user_id} className="chip">
                    <input type="checkbox" value={member.user_id} {...register('assignee_ids')} />
                    {member.user.display_name}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 font-medium">Метки</p>
              {data.labels.length === 0 && <p className="text-sm text-muted">В проекте пока нет меток</p>}
              <div className="flex max-h-32 flex-wrap gap-2 overflow-y-auto p-0.5">
                {data.labels.map((label) => (
                  <label key={label.id} className="chip">
                    <input type="checkbox" value={label.id} {...register('label_ids')} />
                    <span className="size-2.5 rounded-full" style={{ background: label.color }} />
                    {label.name}
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <Field label="Статус" error={errors.state_id?.message}>
              <select className="input" {...register('state_id')}>
                {data.states.map((state) => (
                  <option key={state.id} value={state.id}>{state.name}</option>
                ))}
              </select>
            </Field>

            <Field label="Приоритет">
              <select className="input" {...register('priority')}>
                {priorities.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </Field>

            <Field label="Внутри задачи">
              <select className="input" {...register('parent_id')}>
                <option value="">Не выбрана</option>
                {parents.map((item) => (
                  <option key={item.id} value={item.id}>{item.title}</option>
                ))}
              </select>
            </Field>

            <Field label="Начало">
              <input type="date" className="input" {...register('start_date')} />
            </Field>

            <Field label="Срок">
              <input type="date" className="input" {...register('due_date')} />
            </Field>

            <Field label="Оценка, баллы" error={errors.estimate_points?.message}>
              <input type="number" min={0} step="any" className="input" {...register('estimate_points')} />
            </Field>
          </div>
        </div>

        {error && <p className="error mt-6">{error}</p>}

        <button className="button mt-6" disabled={isSubmitting}>Создать задачу</button>
      </form>
    </Modal>
  );
}
