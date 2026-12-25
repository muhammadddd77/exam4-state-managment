import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { errorText } from '@/app/auth/api/axios';
import { useUser } from '@/app/auth/use-user';
import { getRole, isAdmin, type Member } from '@/app/workspaces/api/members';
import { createComment, getComments, type Comment } from './api/comments';
import { CommentForm } from './comment-form';
import { CommentItem } from './comment-item';

type Props = { issueId: string; members: Member[]; canEdit: boolean };

export function Comments({ issueId, members, canEdit }: Props) {
  const { workspaceSlug, projectId } = useParams<{ workspaceSlug: string; projectId: string }>();
  const { user } = useUser();
  const [comments, setComments] = useState<Comment[]>([]);
  const [answerId, setAnswerId] = useState('');
  const [error, setError] = useState('');

  const admin = isAdmin(getRole(members, user));
  const mainComments = comments.filter((comment) => !comment.parent_comment_id);

  useEffect(() => {
    getComments(workspaceSlug, projectId, issueId)
      .then((data) => setComments(data))
      .catch((error) => setError(errorText(error)));
  }, [workspaceSlug, projectId, issueId]);

  async function reload() {
    const data = await getComments(workspaceSlug, projectId, issueId);
    setComments(data);
  }

  async function create(body: string) {
    await createComment(workspaceSlug, projectId, issueId, body, null);
    await reload();
  }

  async function createAnswer(body: string) {
    await createComment(workspaceSlug, projectId, issueId, body, answerId);
    setAnswerId('');
    await reload();
  }

  function showComment(comment: Comment, mainId: string) {
    return (
      <CommentItem
        key={comment.id}
        issueId={issueId}
        comment={comment}
        members={members}
        canAnswer={canEdit}
        canEdit={canEdit && (admin || comment.author.id === user?.id)}
        answer={() => setAnswerId(mainId)}
        reload={reload}
      />
    );
  }

  return (
    <section>
      <h2 className="font-semibold">Комментарии</h2>
      {error && <p className="error mt-2">{error}</p>}
      {comments.length === 0 && !error && <p className="mt-2 text-sm text-muted">Комментариев пока нет</p>}

      {mainComments.map((main) => (
        <div key={main.id}>
          {showComment(main, main.id)}
          <div className="ml-11">
            {comments
              .filter((comment) => comment.parent_comment_id === main.id)
              .map((comment) => showComment(comment, main.id))}
            {answerId === main.id && (
              <CommentForm button="Ответить" members={members} save={createAnswer} close={() => setAnswerId('')} />
            )}
          </div>
        </div>
      ))}

      {canEdit && <CommentForm button="Отправить" members={members} save={create} />}
    </section>
  );
}
