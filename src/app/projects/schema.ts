import { z } from 'zod';

export const projectSchema = z.object({
  name: z.string().trim().min(1, 'Введите название').max(100, 'Не больше 100 символов'),
  identifier: z
    .string()
    .toUpperCase()
    .min(1, 'Введите код')
    .max(10, 'Не больше 10 символов')
    .regex(/^[A-Z0-9]+$/, 'Только латинские буквы и цифры'),
  description: z.string().max(500, 'Не больше 500 символов'),
  lead_id: z.string(),
});

export type ProjectInput = z.infer<typeof projectSchema>;
