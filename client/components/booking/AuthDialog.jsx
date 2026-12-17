'use client';
import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useI18n } from '@/lib/i18n/I18nProvider';
import AuthForm from '../AuthForm';

export default function AuthDialog({ open, onClose, onDone, summary }) {
  const { t } = useI18n();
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
      className="m-auto w-[calc(100%-2rem)] max-w-[440px] rounded-xl border border-line bg-raised p-0 text-cream shadow-float backdrop:bg-black/70 backdrop:backdrop-blur-[2px]"
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-[1.75rem] leading-tight">{t('book.signInTitle')}</h2>
            <p className="mt-2 text-[0.92rem] text-muted">{t('book.signInHeld', { summary })}</p>
          </div>
          <button onClick={onClose} aria-label={t('nav.close')} className="-m-2 grid size-10 place-items-center rounded-sm text-muted transition-colors hover:text-cream">
            <X size={20} strokeWidth={1.6} />
          </button>
        </div>
        <div className="mt-7">{open && <AuthForm initialMode="register" onDone={onDone} />}</div>
      </div>
    </dialog>
  );
}
