import { X } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { errorText } from '@/app/auth/api/axios';
import type { Issue } from '@/app/issues/api/issues';
import { createRelation, deleteRelation, getRelations, type RelationGroups } from './api/relations';

type Props = { issueId: string; issues: Issue[]; canEdit: boolean };

export function Relations({ issueId, issues, canEdit }: Props) {
  const { workspaceSlug, projectId } = useParams<{ workspaceSlug: string; projectId: string }>();
  const [relations, setRelations] = useState<RelationGroups | null>(null);
  const [type, setType] = useState('blocks');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const groups = [
    { id: 'blocks', name: 'Блокирует', list: relations?.blocks || [] },
    { id: 'blocked_by', name: 'Заблокирована', list: relations?.blocked_by || [] },
    { id: 'relates_to', name: 'Связана с', list: relations?.relates_to || [] },
    { id: 'duplicates', name: 'Дубликат', list: relations?.duplicates || [] },
  ];
  const isEmpty = groups.every((group) => group.list.length === 0);

  const text = search.trim().toLowerCase();
  const found = issues.filter((issue) => issue.id !== issueId && issue.title.toLowerCase().includes(text));

  useEffect(() => {
    getRelations(workspaceSlug, projectId, issueId)
      .then((data) => setRelations(data))
      .catch((error) => setError(errorText(error)));
  }, [workspaceSlug, projectId, issueId]);

  async function reload() {
    const data = await getRelations(workspaceSlug, projectId, issueId);
    setRelations(data);
  }

  async function add(relatedId: string) {
    try {
      setError('');
      await createRelation(workspaceSlug, projectId, issueId, type, relatedId);
      setSearch('');
      await reload();
    } catch (error) {
      setError(errorText(error, 'CONFLICT', 'Такая связь уже есть'));
    }
  }

  async function remove(relationId: string) {
    try {
      setError('');
      await deleteRelation(workspaceSlug, projectId, issueId, relationId);
      await reload();
    } catch (error) {
      setError(errorText(error));
    }
  }

  return (
    <section className="text-sm">
      <h2 className="text-base font-semibold">Связи с другими задачами</h2>
      {error && <p className="error mt-2">{error}</p>}

      {relations && groups.map((group) => (
        <div key={group.id}>
          {group.list.length > 0 && <p className="mt-3 text-muted">{group.name}</p>}
          {group.list.map((relation) => (
            <div key={relation.id} className="flex items-center gap-2 border-b border-line">
              <Link
                href={`/issues/${workspaceSlug}/${relation.related_issue.project_id}/${relation.related_issue.id}`}
                className="mr-auto truncate py-2 hover:underline"
              >
                {relation.related_issue.title}
              </Link>
              {canEdit && (
                <button onClick={() => remove(relation.id)} title="Убрать связь" className="icon-button">
                  <X size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      ))}

      {canEdit && (
        <div className="mt-3 flex gap-2">
          <select
            aria-label="Вид связи"
            value={type}
            onChange={(event) => setType(event.target.value)}
            className="input mt-0 h-9 w-40 shrink-0 px-2"
          >
            {groups.map((group) => (
              <option key={group.id} value={group.id}>{group.name}</option>
            ))}
          </select>
          <input
            aria-label="Найти задачу"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Найти задачу"
            className="input mt-0 h-9"
          />
        </div>
      )}

      {text && (
        <div className="mt-2 rounded-lg border border-line p-1">
          {found.length === 0 && <p className="px-2.5 py-2 text-muted">Ничего не найдено</p>}
          {found.slice(0, 6).map((issue) => (
            <button key={issue.id} onClick={() => add(issue.id)} className="item">
              <span className="truncate">{issue.title}</span>
            </button>
          ))}
        </div>
      )}
      {!canEdit && relations && isEmpty && <p className="mt-2 text-muted">Связей пока нет</p>}
    </section>
  );
}
