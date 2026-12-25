import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { errorText } from '@/app/auth/api/axios';
import type { Member } from '@/app/workspaces/api/members';
import { commentSchema, type CommentInput } from './schema';

type Props = {
  text?: string;
  button: string;
  members: Member[];
  save: (body: string) => Promise<void>;
  close?: () => void;
};

export function CommentForm({ text = '', button, members, save, close }: Props) {
  const [error, setError] = useState('');
  const { register, handleSubmit, reset, getValues, setValue, setFocus, formState } = useForm<CommentInput>({
    resolver: zodResolver(commentSchema),
    defaultValues: { body: text },
  });
  const { errors, isSubmitting } = formState;

  async function onSubmit(input: CommentInput) {
    try {
      setError('');
      await save(input.body);
      reset();
    } catch (error) {
      setError(errorText(error));
    }
  }

  function addName(email: string) {
    const name = email.split('@')[0];
    setValue('body', `${getValues('body')} @${name} `.trimStart());
    setFocus('body');
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-2">
      <textarea
        aria-label="Комментарий"
        rows={3}
        placeholder="Напишите комментарий"
        className="input h-auto py-2.5 text-sm"
        {...register('body')}
      />
      {errors.body && <p className="mt-1 text-sm text-danger">{errors.body.message}</p>}
      {error && <p className="error mt-2">{error}</p>}

      <div className="mt-2 flex items-center gap-2">
        <button className="button h-9 px-4 text-sm" disabled={isSubmitting}>{button}</button>
        {close && <button type="button" onClick={close} className="item w-auto">Отмена</button>}
        <select
          aria-label="Позвать человека"
          value=""
          onChange={(event) => addName(event.target.value)}
          className="plain ml-auto h-9 w-44 text-sm"
        >
          <option value="" className="bg-ground">@ Позвать</option>
          {members.map((member) => (
            <option key={member.user_id} value={member.user.email} className="bg-ground">
              {member.user.display_name}
            </option>
          ))}
        </select>
      </div>
    </form>
  );
}
