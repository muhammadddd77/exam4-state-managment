'use client';

import { Pencil, Plus, Tag, Trash2 } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { errorText } from '@/app/auth/api/axios';
import { useUser } from '@/app/auth/use-user';
import { getMembers, getRole, isAdmin, type Member } from '@/app/workspaces/api/members';
import { deleteLabel, getLabels, type Label } from '../../api/labels';
import { LabelForm } from '../../label-form';

export default function LabelsPage() {
  const { workspaceSlug, projectId } = useParams<{ workspaceSlug: string; projectId: string }>();
  const { user } = useUser();
  const [labels, setLabels] = useState<Label[] | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<Label | null>(null);

  const canEdit = isAdmin(getRole(members, user));

  useEffect(() => {
    getLabels(workspaceSlug, projectId)
      .then((data) => setLabels(data))
      .catch((error) => setError(errorText(error, 'NOT_FOUND', 'Проект не найден')));
    getMembers(workspaceSlug)
      .then((data) => setMembers(data))
      .catch(() => setMembers([]));
  }, [workspaceSlug, projectId]);

  async function reload() {
    const data = await getLabels(workspaceSlug, projectId);
    setLabels(data);
  }

  function openForm(label: Label | null) {
    setCurrent(label);
    setOpen(true);
  }

  async function remove(label: Label) {
    if (!confirm(`Удалить метку «${label.name}»? Она исчезнет и из задач.`)) return;
    try {
      setError('');
      await deleteLabel(workspaceSlug, projectId, label.id);
      await reload();
    } catch (error) {
      setError(errorText(error));
    }
  }

  if (!labels) return <p className="p-6">{error || 'Загрузка…'}</p>;

  return (
    <>
      <header className="title justify-between">
        <h1>Метки</h1>
        {canEdit && (
          <button onClick={() => openForm(null)} className="button h-9 px-4 text-sm">
            <Plus size={16} />
            Новая метка
          </button>
        )}
      </header>

      <div className="mx-auto max-w-3xl p-6">
        {error && <p className="error mb-6">{error}</p>}

        {labels.length === 0 && (
          <div className="py-16 text-center">
            <Tag size={36} className="mx-auto mb-4 text-muted" />
            <p className="font-semibold">Меток пока нет</p>
            <p className="mt-1 text-muted">Метка помогает быстро найти похожие задачи, например все ошибки.</p>
          </div>
        )}

        {labels.map((label) => (
          <div key={label.id} className="flex min-h-14 items-center gap-1 border-b border-line pr-1 pl-4">
            <span className="size-3.5 shrink-0 rounded-full" style={{ background: label.color }} />
            <p className="ml-2 truncate font-medium">{label.name}</p>

            {canEdit && (
              <div className="ml-auto flex shrink-0">
                <button onClick={() => openForm(label)} title="Изменить" className="icon-button">
                  <Pencil size={18} />
                </button>
                <button onClick={() => remove(label)} title="Удалить" className="icon-button text-danger">
                  <Trash2 size={18} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {open && <LabelForm label={current} close={() => setOpen(false)} reload={reload} />}
    </>
  );
}
