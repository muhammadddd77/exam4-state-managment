import { useParams } from 'next/navigation';
import { useState } from 'react';
import { errorText } from '@/app/auth/api/axios';
import { Avatar } from '@/app/ui/avatar';
import type { Member } from '@/app/workspaces/api/members';
import { deleteComment, updateComment, type Comment } from './api/comments';
import { CommentForm } from './comment-form';

type Props = {
  issueId: string;
  comment: Comment;
  members: Member[];
  canAnswer: boolean;
  canEdit: boolean;
  answer: () => void;
  reload: () => Promise<void>;
};

export function CommentItem({ issueId, comment, members, canAnswer, canEdit, answer, reload }: Props) {
  const { workspaceSlug, projectId } = useParams<{ workspaceSlug: string; projectId: string }>();
  const [edit, setEdit] = useState(false);
  const [error, setError] = useState('');

  const created = new Date(comment.created_at);
  const updated = new Date(comment.updated_at);
  const isChanged = updated.getTime() - created.getTime() > 1000;
  const date = created.toLocaleString('ru', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  async function save(body: string) {
    await updateComment(workspaceSlug, projectId, issueId, comment.id, body);
    await reload();
    setEdit(false);
  }

  async function remove() {
    if (!confirm('Удалить комментарий?')) return;
    try {
      await deleteComment(workspaceSlug, projectId, issueId, comment.id);
      await reload();
    } catch (error) {
      setError(errorText(error));
    }
  }

  if (comment.deleted_at) return <p className="py-3 text-sm text-muted">Комментарий удалён</p>;

  return (
    <div className="flex gap-3 py-3">
      <Avatar user={comment.author} className="size-8 shrink-0 text-sm" />

      <div className="min-w-0 flex-1 text-sm">
        <p>
          <b className="font-semibold">{comment.author.display_name}</b>
          <span className="ml-2 text-muted">{date}</span>
          {isChanged && <span className="ml-2 text-muted">изменён</span>}
        </p>

        {edit ? (
          <CommentForm
            text={comment.body}
            button="Сохранить"
            members={members}
            save={save}
            close={() => setEdit(false)}
          />
        ) : (
          <>
            <p className="mt-1 break-words whitespace-pre-wrap">{comment.body}</p>
            <div className="mt-1 flex gap-4 text-muted">
              {canAnswer && <button onClick={answer} className="cursor-pointer hover:text-ink">Ответить</button>}
              {canEdit && (
                <>
                  <button onClick={() => setEdit(true)} className="cursor-pointer hover:text-ink">Изменить</button>
                  <button onClick={remove} className="cursor-pointer hover:text-danger">Удалить</button>
                </>
              )}
            </div>
          </>
        )}
        {error && <p className="error mt-2">{error}</p>}
      </div>
    </div>
  );
}
