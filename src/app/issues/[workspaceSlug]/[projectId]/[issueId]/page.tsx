'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { errorText } from '@/app/auth/api/axios';
import { useUser } from '@/app/auth/use-user';
import { getRole } from '@/app/workspaces/api/members';
import { getData, type Data } from '../../../api/data';
import { getIssue, type Changes, type Issue } from '../../../api/issues';
import { IssueView } from '../../../issue-view';

type Params = { workspaceSlug: string; projectId: string; issueId: string };

export default function IssuePage() {
  const router = useRouter();
  const params = useSearchParams();
  const { workspaceSlug, projectId, issueId } = useParams<Params>();
  const { user } = useUser();
  const [data, setData] = useState<Data | null>(null);
  const [issue, setIssue] = useState<Issue | null>(null);
  const [error, setError] = useState('');

  const myRole = getRole(data?.members || [], user);
  const canEdit = myRole !== '' && myRole !== 'guest';
  const back = `/issues/${workspaceSlug}/${projectId}?${params}`;

  useEffect(() => {
    async function load() {
      try {
        const newIssue = await getIssue(workspaceSlug, projectId, issueId);
        setIssue(newIssue);
        const newData = await getData(workspaceSlug, projectId);
        setData(newData);
      } catch (error) {
        setError(errorText(error, 'NOT_FOUND', 'Задача не найдена'));
      }
    }
    load();
    return () => setIssue(null);
  }, [workspaceSlug, projectId, issueId]);

  function onChange(id: string, changes: Changes) {
    setIssue((old) => {
      if (old?.id !== id) return old;
      return { ...old, ...changes };
    });
  }

  if (error) {
    return (
      <div className="p-6">
        <p className="error mb-4">{error}</p>
        <Link href={back} className="link">Все задачи</Link>
      </div>
    );
  }

  if (!data || !issue) return <p className="p-6">Загрузка…</p>;

  return (
    <IssueView
      issue={issue}
      data={data}
      canEdit={canEdit}
      onChange={onChange}
      onDelete={() => router.push(back)}
      wide
    >
      <Link href={back} className="item w-auto">
        <ArrowLeft size={16} />
        Все задачи
      </Link>
    </IssueView>
  );
}
