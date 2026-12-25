import { z } from 'zod';

const name = z.string().trim().min(1, 'Введите имя').max(100, 'Не больше 100 символов');
const email = z.email('Неверный email');
const newPassword = z.string().min(8, 'Не короче 8 символов');

export const loginSchema = z.object({
  email: email,
  password: z.string().min(1, 'Введите пароль'),
});

export const registerSchema = z.object({
  display_name: name,
  email: email,
  password: newPassword,
});

export const profileSchema = z.object({
  display_name: name,
  avatar_url: z.url('Нужна ссылка, например https://…').or(z.literal('')),
});

export const passwordSchema = z.object({
  current_password: z.string().min(1, 'Введите текущий пароль'),
  new_password: newPassword,
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type PasswordInput = z.infer<typeof passwordSchema>;
