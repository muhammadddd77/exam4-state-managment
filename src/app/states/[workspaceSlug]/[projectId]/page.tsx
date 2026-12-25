'use client';

import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { errorText } from '@/app/auth/api/axios';
import { useUser } from '@/app/auth/use-user';
import { StateIcon } from '@/app/ui/state-icon';
import { getMembers, getRole, isAdmin, type Member } from '@/app/workspaces/api/members';
import { getStates, groups, updateState, type State } from '../../api/states';
import { DeleteState } from '../../delete-state';
import { StateForm } from '../../state-form';

export default function StatesPage() {
  const { workspaceSlug, projectId } = useParams<{ workspaceSlug: string; projectId: string }>();
  const { user } = useUser();
  const [states, setStates] = useState<State[] | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [error, setError] = useState('');
  const [modal, setModal] = useState('');
  const [current, setCurrent] = useState<State | null>(null);
  const [groupId, setGroupId] = useState('backlog');
  const [moving, setMoving] = useState(false);

  const canEdit = isAdmin(getRole(members, user));

  useEffect(() => {
    getStates(workspaceSlug, projectId)
      .then((data) => setStates(data))
      .catch((error) => setError(errorText(error, 'NOT_FOUND', 'Проект не найден')));
    getMembers(workspaceSlug)
      .then((data) => setMembers(data))
      .catch(() => setMembers([]));
  }, [workspaceSlug, projectId]);

  async function reload() {
    const data = await getStates(workspaceSlug, projectId);
    setStates(data);
  }

  function openForm(state: State | null, newGroupId: string) {
    setCurrent(state);
    setGroupId(newGroupId);
    setModal('form');
  }

  function openDelete(state: State) {
    setCurrent(state);
    setModal('delete');
  }

  async function move(first: State, second: State) {
    if (!states) return;
    const list = [...states];
    list[states.indexOf(first)] = second;
    list[states.indexOf(second)] = first;

    try {
      setError('');
      setMoving(true);
      for (let i = 0; i < list.length; i++) {
        if (list[i].order !== i) await updateState(workspaceSlug, projectId, list[i].id, { order: i });
      }
      await reload();
    } catch (error) {
      setError(errorText(error));
    }
    setMoving(false);
  }

  if (!states) return <p className="p-6">{error || 'Загрузка…'}</p>;

  return (
    <>
      <h1 className="title">Статусы</h1>

      <div className="mx-auto max-w-3xl p-6">
        {error && <p className="error mb-6">{error}</p>}

        {groups.map((group) => {
          const list = states.filter((state) => state.group === group.id);

          return (
            <section key={group.id} className="mb-8">
              <header className="flex h-11 items-center justify-between rounded-lg bg-panel pr-1 pl-4">
                <h2 className="font-semibold">{group.name}</h2>
                {canEdit && (
                  <button
                    onClick={() => openForm(null, group.id)}
                    title={`Добавить статус: ${group.name}`}
                    className="icon-button"
                  >
                    <Plus size={18} />
                  </button>
                )}
              </header>

              {list.length === 0 && <p className="px-4 py-3 text-sm text-muted">Статусов нет</p>}

              {list.map((state, index) => (
                <div key={state.id} className="flex min-h-14 items-center gap-1 border-b border-line pr-1 pl-4">
                  <StateIcon group={state.group} color={state.color} />
                  <p className="ml-2 truncate font-medium">{state.name}</p>
                  {state.is_default && <p className="ml-2 shrink-0 text-sm text-muted">по умолчанию</p>}

                  {canEdit && (
                    <div className="ml-auto flex shrink-0">
                      <button
                        onClick={() => move(state, list[index - 1])}
                        disabled={index === 0 || moving}
                        title="Выше"
                        className="icon-button disabled:invisible"
                      >
                        <ArrowUp size={18} />
                      </button>
                      <button
                        onClick={() => move(state, list[index + 1])}
                        disabled={index === list.length - 1 || moving}
                        title="Ниже"
                        className="icon-button disabled:invisible"
                      >
                        <ArrowDown size={18} />
                      </button>
                      <button onClick={() => openForm(state, group.id)} title="Изменить" className="icon-button">
                        <Pencil size={18} />
                      </button>
                      {states.length > 1 && (
                        <button onClick={() => openDelete(state)} title="Удалить" className="icon-button text-danger">
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </section>
          );
        })}
      </div>

      {modal === 'form' && (
        <StateForm state={current} group={groupId} states={states} close={() => setModal('')} reload={reload} />
      )}
      {modal === 'delete' && current && (
        <DeleteState state={current} states={states} close={() => setModal('')} reload={reload} />
      )}
    </>
  );
}
