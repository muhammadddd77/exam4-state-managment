import { CalendarDays } from 'lucide-react';
import { Avatar } from '@/app/ui/avatar';
import type { Data } from './api/data';
import type { Issue } from './api/issues';
import { formatDate } from './dates';
import { PriorityIcon } from './priority';

export function IssueInfo({ issue, data }: { issue: Issue; data: Data }) {
  const labelIds = data.labelIds[issue.id] || [];
  const assigneeIds = data.assigneeIds[issue.id] || [];
  const labels = data.labels.filter((label) => labelIds.includes(label.id));
  const people = data.members.filter((member) => assigneeIds.includes(member.user_id));

  return (
    <>
      {labels.map((label) => (
        <span key={label.id} className="flex max-w-40 items-center gap-1.5 rounded-full border border-line px-2 text-xs">
          <span className="size-2 shrink-0 rounded-full" style={{ background: label.color }} />
          <span className="truncate leading-6">{label.name}</span>
        </span>
      ))}

      {issue.due_date && (
        <span title="Срок" className="flex shrink-0 items-center gap-1 text-xs text-muted">
          <CalendarDays size={14} />
          {formatDate(issue.due_date)}
        </span>
      )}

      <PriorityIcon priority={issue.priority} />

      {people.map((person) => (
        <span key={person.user_id} title={person.user.display_name}>
          <Avatar user={person.user} className="size-6 text-xs" />
        </span>
      ))}
    </>
  );
}
