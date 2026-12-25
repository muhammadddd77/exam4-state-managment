'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Field } from '@/app/ui/field';
import { changePassword, logout } from '../api/auth';
import { errorText } from '../api/axios';
import { passwordSchema, type PasswordInput } from '../schema';

export function PasswordForm() {
  const [error, setError] = useState('');

  const { register, handleSubmit, formState } = useForm<PasswordInput>({
    resolver: zodResolver(passwordSchema),
  });
  const errors = formState.errors;

  async function onSubmit(data: PasswordInput) {
    try {
      setError('');
      await changePassword(data);
      await logout();
      window.location.replace('/auth/login');
    } catch (error) {
      setError(errorText(error, 'UNAUTHORIZED', 'Неверный текущий пароль'));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <h2 className="text-xl font-semibold">Смена пароля</h2>

      <Field label="Текущий пароль" error={errors.current_password?.message}>
        <input type="password" className="input" {...register('current_password')} />
      </Field>

      <Field label="Новый пароль" error={errors.new_password?.message}>
        <input type="password" className="input" {...register('new_password')} />
      </Field>

      {error && <p className="error">{error}</p>}

      <button className="button">Сменить пароль</button>
    </form>
  );
}