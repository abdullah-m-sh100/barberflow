import Link from 'next/link';

const base =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-[background-color,border-color,color,transform,opacity] duration-150 ease-out active:scale-[0.985] disabled:pointer-events-none disabled:opacity-45 select-none';

const variants = {
  // Brand rule: brass fill, charcoal text.
  primary: 'bg-brass text-charcoal hover:bg-brass-hover active:bg-brass-pressed',
  secondary: 'border border-control/70 text-cream hover:border-cream hover:bg-white/[0.03]',
  quiet: 'text-cream/85 hover:text-cream hover:bg-white/[0.04]',
  danger: 'bg-danger text-charcoal hover:brightness-110',
  dangerText: 'text-danger hover:bg-danger/10',
};
const sizes = {
  sm: 'h-9 rounded-sm px-3.5 text-[0.875rem]',
  md: 'h-11 rounded-sm px-5 text-[0.9375rem]',
  lg: 'h-12 rounded-sm px-6 text-[0.95rem] tracking-[0.01em]',
};

export const buttonClass = (variant = 'primary', size = 'md', extra = '') => `${base} ${variants[variant]} ${sizes[size]} ${extra}`;

export default function Button({ href, variant, size, className = '', ...props }) {
  const cls = buttonClass(variant, size, className);
  if (href) return <Link href={href} className={cls} {...props} />;
  return <button className={cls} {...props} />;
}
