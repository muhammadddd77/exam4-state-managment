import { Maximize2, X } from 'lucide-react';
import Link from 'next/link';
import type { Data } from './api/data';
import type { Changes, Issue } from './api/issues';
import { IssueView } from './issue-view';

type Props = {
  issue: Issue;
  data: Data;
  canEdit: boolean;
  pageLink: string;
  onChange: (issueId: string, changes: Changes) => void;
  onDelete: () => void;
  close: () => void;
};

export function IssuePanel({ issue, data, canEdit, pageLink, onChange, onDelete, close }: Props) {
  function closeOnEscape(event: React.KeyboardEvent) {
    if (event.key !== 'Escape') return;
    if (event.target instanceof HTMLElement) event.target.blur();
    close();
  }

  return (
    <aside
      aria-label="Задача"
      onKeyDown={closeOnEscape}
      className="fixed top-13 right-0 bottom-0 z-20 w-[500px] border-l border-line bg-ground shadow-2xl"
    >
      <IssueView issue={issue} data={data} canEdit={canEdit} onChange={onChange} onDelete={onDelete}>
        <button onClick={close} autoFocus title="Закрыть" className="icon-button">
          <X size={18} />
        </button>
        <Link href={pageLink} title="Открыть на всю страницу" className="icon-button">
          <Maximize2 size={16} />
        </Link>
      </IssueView>
    </aside>
  );
}
