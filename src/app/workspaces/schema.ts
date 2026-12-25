import { z } from 'zod';

const role = z.enum(['admin', 'member', 'guest']);

export const workspaceSchema = z.object({
  name: z.string().trim().min(1, 'Введите название').max(100, 'Не больше 100 символов'),
  slug: z
    .string()
    .min(2, 'Не короче 2 символов')
    .max(50, 'Не больше 50 символов')
    .regex(/^[a-z0-9-]+$/, 'Только маленькие латинские буквы, цифры и дефис'),
});

export const memberSchema = z.object({
  user_id: z.uuid('Неверный ID'),
  role: role,
});

export const inviteSchema = z.object({
  email: z.email('Неверный email'),
  role: role,
});

export type WorkspaceInput = z.infer<typeof workspaceSchema>;
export type MemberInput = z.infer<typeof memberSchema>;
export type InviteInput = z.infer<typeof inviteSchema>;
