'use client';
import { useI18n } from '@/lib/i18n/I18nProvider';

// Lockups are the outlined SVG masters from /public/brand, so the UI and
// downloadable files are the same artwork.
const RATIO = { 'en-horizontal': 7186 / 1118, 'ar-horizontal': 4018 / 943, 'en-stacked': 5578 / 3541, 'ar-stacked': 2662 / 2252 };

export default function Logo({ variant = 'horizontal', tone = 'dark', height = 28, className = '' }) {
  const { locale, t } = useI18n();
  const key = `${locale}-${variant}`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/brand/logos/barberflow-logo-${key}-${tone}.svg`}
      alt={t('brand.name')}
      height={height}
      width={Math.round(height * (RATIO[key] ?? 4))}
      className={`block h-[var(--h)] w-auto ${className}`}
      style={{ '--h': `${height}px` }}
      draggable={false}
    />
  );
}
