import { CircleAlert, CircleCheck, Info } from 'lucide-react';

const TONES = {
  error: { icon: CircleAlert, cls: 'border-danger/35 bg-danger/[0.08] text-danger' },
  success: { icon: CircleCheck, cls: 'border-success/35 bg-success/[0.08] text-success' },
  info: { icon: Info, cls: 'border-line bg-surface text-cream/90' },
};

/** Status message: icon + text, never colour alone. */
export default function Notice({ tone = 'info', children, className = '' }) {
  const { icon: Icon, cls } = TONES[tone];
  return (
    <p role={tone === 'error' ? 'alert' : 'status'} className={`flex items-start gap-2.5 rounded-sm border px-3.5 py-3 text-[0.875rem] leading-snug ${cls} ${className}`}>
      <Icon size={17} strokeWidth={1.75} className="mt-[1px] shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
