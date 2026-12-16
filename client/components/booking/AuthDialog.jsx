'use client';
import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import AuthForm from '../AuthForm';

export default function AuthDialog({ open, onClose, onDone, summary }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[calc(100%-2rem)] max-w-[420px] rounded-xl border border-line bg-paper p-0 text-ink shadow-lift backdrop:bg-ink/40 backdrop:backdrop-blur-[2px]"
    >
      <div className="p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight">Sign in to confirm</h2>
            <p className="mt-1.5 text-[0.92rem] text-muted">{summary} stays held while you do.</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="-m-1.5 rounded-md p-1.5 text-muted transition-colors hover:bg-line/60 hover:text-ink">
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>
        <div className="mt-6">{open && <AuthForm initialMode="register" onDone={onDone} compact />}</div>
      </div>
    </dialog>
  );
}
