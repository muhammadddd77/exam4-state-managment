import { z } from 'zod';

export const issueSchema = z.object({
  title: z.string().trim().min(1, 'Введите название').max(500, 'Не больше 500 символов'),
  description: z.string().max(50000, 'Слишком длинное описание'),
  state_id: z.string().min(1, 'Выберите статус'),
  priority: z.string(),
  parent_id: z.string(),
  start_date: z.string(),
  due_date: z.string(),
  estimate_points: z.string().regex(/^\d*\.?\d*$/, 'Число не меньше 0'),
  assignee_ids: z.array(z.string()),
  label_ids: z.array(z.string()),
});

export type IssueInput = z.infer<typeof issueSchema>;
