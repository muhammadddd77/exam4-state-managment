import { z } from 'zod';

export const commentSchema = z.object({
  body: z.string().trim().min(1, 'Напишите комментарий').max(50000, 'Слишком длинный комментарий'),
});

export type CommentInput = z.infer<typeof commentSchema>;
