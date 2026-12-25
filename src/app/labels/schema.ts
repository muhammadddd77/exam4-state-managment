import { z } from 'zod';

export const labelSchema = z.object({
  name: z.string().trim().min(1, 'Введите название').max(50, 'Не больше 50 символов'),
  color: z.string(),
});

export type LabelInput = z.infer<typeof labelSchema>;
