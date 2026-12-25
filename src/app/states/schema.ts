import { z } from 'zod';

export const stateSchema = z.object({
  name: z.string().trim().min(1, 'Введите название').max(50, 'Не больше 50 символов'),
  color: z.string(),
  group: z.string(),
  is_default: z.boolean(),
});

export type StateInput = z.infer<typeof stateSchema>;
