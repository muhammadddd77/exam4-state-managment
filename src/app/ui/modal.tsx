'use client';

import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';

type Props = { title: string; close: () => void; children: React.ReactNode; wide?: boolean };

export function Modal({ title, close, children, wide }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog ref={dialog} onClose={close} aria-label={title} className={wide ? 'modal w-[860px]' : 'modal'}>
      <h2 className="mb-6 text-xl font-semibold">{title}</h2>
      {children}
      <button
        onClick={close}
        aria-label="Закрыть"
        className="absolute top-6 right-6 cursor-pointer rounded-lg p-2 hover:bg-active"
      >
        <X size={20} />
      </button>
    </dialog>
  );
}
