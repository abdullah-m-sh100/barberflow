import Header from '@/components/Header';
import Mark from '@/components/brand/Mark';
import Button from '@/components/ui/Button';
import { getLocale } from '@/lib/i18n/server';
import { DICTS } from '@/lib/i18n/dict';

export default async function NotFound() {
  const t = DICTS[await getLocale()].notFound;
  return (
    <>
      <Header />
      <main className="mx-auto flex min-h-[70dvh] max-w-xl flex-col items-center justify-center px-5 py-20 text-center">
        <Mark size={44} color="var(--color-brass)" />
        <h1 className="mt-8 font-display text-[2.5rem] leading-tight">{t.title}</h1>
        <p className="mt-3 text-muted">{t.body}</p>
        <Button href="/" className="mt-8">{t.cta}</Button>
      </main>
    </>
  );
}
