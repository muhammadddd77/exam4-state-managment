'use client';

import { CalendarDays, ChartGantt, List, Plus, SquareKanban, Table2 } from 'lucide-react';
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { errorText } from '@/app/auth/api/axios';
import { useUser } from '@/app/auth/use-user';
import { getRole } from '@/app/workspaces/api/members';
import { getData, type Data } from '../../api/data';
import { getIssue, getIssues, type Changes, type Group, type Issue, type Result } from '../../api/issues';
import { Board } from '../../board';
import { Calendar } from '../../calendar';
import { Filters } from '../../filters';
import { IssueForm } from '../../issue-form';
import { IssueList } from '../../issue-list';
import { IssuePanel } from '../../issue-panel';
import { IssueTable } from '../../issue-table';
import { Timeline } from '../../timeline';
import { Toolbar } from '../../toolbar';

const views = [
  { id: 'list', name: 'Список', icon: <List size={16} /> },
  { id: 'board', name: 'Доска', icon: <SquareKanban size={16} /> },
  { id: 'table', name: 'Таблица', icon: <Table2 size={16} /> },
  { id: 'calendar', name: 'Календарь', icon: <CalendarDays size={16} /> },
  { id: 'timeline', name: 'Шкала', icon: <ChartGantt size={16} /> },
];

const filterNames = [
  'search',
  'state',
  'priority',
  'assignee',
  'label',
  'created_by',
  'parent_id',
  'due_after',
  'due_before',
  'created_after',
  'created_before',
];

export default function IssuesPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { workspaceSlug, projectId } = useParams<{ workspaceSlug: string; projectId: string }>();
  const { user } = useUser();
  const [data, setData] = useState<Data | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<Issue | null>(null);
  const [stateId, setStateId] = useState('');

  const params = useSearchParams();
  const query = params.toString();
  const view = params.get('view') || 'list';
  const hasFilters = filterNames.some((name) => params.get(name));

  const myRole = getRole(data?.members || [], user);
  const canEdit = myRole !== '' && myRole !== 'guest';

  useEffect(() => {
    let old = false;
    getData(workspaceSlug, projectId)
      .then((data) => {
        if (!old) setData(data);
      })
      .catch((error) => {
        if (!old) setError(errorText(error, 'NOT_FOUND', 'Проект не найден'));
      });
    return () => {
      old = true;
    };
  }, [workspaceSlug, projectId, version]);

  useEffect(() => {
    let old = false;
    getIssues(workspaceSlug, projectId, query)
      .then((result) => {
        if (old) return;
        setError('');
        setResult(result);
      })
      .catch((error) => {
        if (!old) setError(errorText(error, 'NOT_FOUND', 'Проект не найден'));
      });
    return () => {
      old = true;
    };
  }, [workspaceSlug, projectId, query, version]);

  useEffect(() => {
    return () => setCurrent(null);
  }, []);

  function reload() {
    setVersion((version) => version + 1);
  }

  function change(name: string, value: string) {
    const newParams = new URLSearchParams(query);
    if (value) newParams.set(name, value);
    else newParams.delete(name);
    router.replace(`${pathname}?${newParams}`, { scroll: false });
  }

  function clearFilters() {
    const newParams = new URLSearchParams(query);
    for (const name of filterNames) newParams.delete(name);
    router.replace(`${pathname}?${newParams}`, { scroll: false });
  }

  async function loadMore() {
    if (!result?.cursor) return;
    try {
      const more = await getIssues(workspaceSlug, projectId, query, result.cursor);
      const issues = [...result.groups[0].issues, ...more.groups[0].issues];
      setResult({ ...more, groups: [{ key: null, issues }] });
    } catch (error) {
      setError(errorText(error));
    }
  }

  function setGroups(groups: Group[]) {
    if (!result) return;
    setResult({ ...result, groups: groups });
    for (const group of groups) {
      const changed = group.issues.find((issue) => issue.id === current?.id);
      if (changed) setCurrent(changed);
    }
  }

  function changeCurrent(issueId: string, changes: Changes) {
    setCurrent((old) => {
      if (old?.id !== issueId) return old;
      return { ...old, ...changes };
    });
    reload();
  }

  function deleteCurrent() {
    setCurrent(null);
    reload();
  }

  function openNew(newStateId: string) {
    setCurrent(null);
    setStateId(newStateId);
    setOpen(true);
  }

  async function openIssue(issueId: string) {
    try {
      setError('');
      const issue = await getIssue(workspaceSlug, projectId, issueId);
      const newData = await getData(workspaceSlug, projectId);
      setData(newData);
      setCurrent(issue);
    } catch (error) {
      setError(errorText(error, 'NOT_FOUND', 'Задача не найдена'));
    }
  }

  if (!data || !result) return <p className="p-6">{error || 'Загрузка…'}</p>;

  const defaultState = data.states.find((state) => state.is_default) || data.states[0];
  const issues: Issue[] = [];
  for (const group of result.groups) issues.push(...group.issues);

  return (
    <div className="flex h-full flex-col">
      <header className="title shrink-0 gap-3">
        <h1 className="mr-auto truncate">{data.project.name}: задачи</h1>

        <div className="flex rounded-lg bg-panel p-0.5 text-sm">
          {views.map((item) => (
            <button
              key={item.id}
              onClick={() => change('view', item.id)}
              aria-pressed={view === item.id}
              className="tab"
            >
              {item.icon}
              {item.name}
            </button>
          ))}
        </div>

        {canEdit && (
          <button onClick={() => openNew(defaultState?.id || '')} className="button h-9 px-4 text-sm">
            <Plus size={16} />
            Новая задача
          </button>
        )}
      </header>

      <Toolbar
        params={params}
        change={change}
        hasFilters={hasFilters}
        clearFilters={clearFilters}
        showFilters={showFilters}
        setShowFilters={setShowFilters}
      />
      {showFilters && <Filters params={params} change={change} data={data} />}
      {error && <p className="error mx-6 mt-4">{error}</p>}
      {issues.length === 0 && (
        <p className="px-6 pt-6 text-muted">
          {hasFilters ? 'Ничего не найдено. Поменяйте фильтры.' : 'Задач пока нет.'}
        </p>
      )}
      {issues.length >= 500 && result.group !== 'none' && (
        <p className="px-6 pt-6 text-muted">Показаны первые 500 задач. Остальные найдите фильтром.</p>
      )}

      {result.view === 'board' && (
        <Board
          groups={result.groups}
          setGroups={setGroups}
          data={data}
          canEdit={canEdit}
          setError={setError}
          openIssue={openIssue}
          openNew={openNew}
        />
      )}

      {result.view !== 'board' && (
        <div className="min-h-0 flex-1 overflow-y-auto">
          {result.view === 'list' && (
            <IssueList result={result} data={data} canEdit={canEdit} openIssue={openIssue} openNew={openNew} />
          )}
          {result.view === 'table' && (
            <IssueTable
              issues={issues}
              setGroups={setGroups}
              data={data}
              canEdit={canEdit}
              setError={setError}
              openIssue={openIssue}
            />
          )}
          {result.view === 'calendar' && <Calendar issues={issues} data={data} openIssue={openIssue} />}
          {result.view === 'timeline' && <Timeline issues={issues} data={data} openIssue={openIssue} />}

          {result.cursor && (
            <button onClick={loadMore} className="button m-6 bg-active text-ink">Загрузить ещё</button>
          )}
        </div>
      )}

      {current && (
        <IssuePanel
          key={current.id}
          issue={current}
          data={data}
          canEdit={canEdit}
          pageLink={`${pathname}/${current.id}?${query}`}
          onChange={changeCurrent}
          onDelete={deleteCurrent}
          close={() => setCurrent(null)}
        />
      )}

      {open && (
        <IssueForm
          stateId={stateId}
          data={data}
          close={() => setOpen(false)}
          reload={reload}
        />
      )}
    </div>
  );
}
