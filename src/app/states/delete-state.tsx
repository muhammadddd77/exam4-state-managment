'use client';

import { useParams } from 'next/navigation';
import { useState } from 'react';
import { errorText } from '@/app/auth/api/axios';
import { Field } from '@/app/ui/field';
import { Modal } from '@/app/ui/modal';
import { deleteState, type State } from './api/states';

type Props = { state: State; states: State[]; close: () => void; reload: () => Promise<void> };

export function DeleteState({ state, states, close, reload }: Props) {
  const { workspaceSlug, projectId } = useParams<{ workspaceSlug: string; projectId: string }>();
  const others = states.filter((item) => item.id !== state.id);
  const [newStateId, setNewStateId] = useState(others[0].id);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function remove() {
    try {
      setError('');
      setLoading(true);
      await deleteState(workspaceSlug, projectId, state.id, newStateId);
      await reload();
      close();
    } catch (error) {
      setError(errorText(error, 'INTERNAL_ERROR', 'Статус не удалился. Так бывает, если в нём есть удалённые задачи.'));
      setLoading(false);
    }
  }

  return (
    <Modal title="Удалить статус" close={close}>
      <div className="space-y-5">
        <p className="break-words">Статус «{state.name}» удалится навсегда. Его задачи останутся в проекте.</p>

        <Field label="Куда перенести задачи">
          <select value={newStateId} onChange={(event) => setNewStateId(event.target.value)} className="input">
            {others.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </Field>

        {error && <p className="error">{error}</p>}

        <button onClick={remove} disabled={loading} className="button w-full border border-danger bg-ground text-danger">
          Удалить статус
        </button>
      </div>
    </Modal>
  );
}
