'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import AuthForm from './AuthForm';
import Logo from './Logo';
import { api } from '@/lib/api';
import { useSession } from '@/lib/session';
import { fmtDay, fmtTime } from '@/lib/time';

// Only same-site paths, never "//evil.com".
const safeNext = (n) => (n && n.startsWith('/') && !n.startsWith('//') ? n : null);

const COPY = {
  login: { title: 'Welcome back', sub: 'Sign in to book, see your next visit, or cancel.' },
  register: { title: 'Create your account', sub: 'One account keeps your bookings and sends your confirmations.' },
};

function NextOpening() {
  const [slot, setSlot] = useState(null);
  useEffect(() => {
    const ctrl = new AbortController();
    (async () => {
      const { days } = await api('/availability/days?service=haircut&days=7', { signal: ctrl.signal });
      const day = days.find((d) => d.available);
      if (!day) return;
      const { slots } = await api(`/availability/slots?service=haircut&date=${day.date}`, { signal: ctrl.signal });
      if (slots[0]) setSlot(slots[0]);
    })().catch(() => {});
    return () => ctrl.abort();
  }, []);

  return (
    <div className={`rounded-xl border border-white/15 bg-ink/70 p-5 text-paper backdrop-blur-md transition-opacity duration-500 ${slot ? 'opacity-100' : 'opacity-0'}`}>
      <p className="text-[0.85rem] text-paper/60">Next free chair</p>
      <p className="mt-1 font-display text-2xl font-semibold tracking-tight">
        {slot ? `${fmtDay(slot.startAt)}, ${fmtTime(slot.startAt)}` : '\u00a0'}
      </p>
    </div>
  );
}

export default function LoginView() {
  const params = useSearchParams();
  const router = useRouter();
  const { session, ready } = useSession();
  const [mode, setMode] = useState(params.get('mode') === 'register' ? 'register' : 'login');
  const next = safeNext(params.get('next'));

  const go = (user) => router.replace(next ?? (user?.role === 'admin' ? '/admin' : '/bookings'));

  // Already signed in? Don't show the form.
  useEffect(() => {
    if (ready && session) go(session.user);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <Link href="/" aria-label="BarberFlow home" className="self-start"><Logo /></Link>

        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-14">
          <h1 key={mode} className="chip-in font-display text-[2.6rem] font-bold leading-[1.02] tracking-[-0.03em]">
            {COPY[mode].title}
          </h1>
          <p className="mt-3 text-[1rem] leading-relaxed text-muted">{COPY[mode].sub}</p>
          <div className="mt-9">
            <AuthForm initialMode={mode} onModeChange={setMode} onDone={go} />
          </div>
        </div>

        <p className="text-center text-[0.8rem] text-muted sm:text-left">
          Prefer to walk in? <Link href="/#hours" className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink">See opening hours</Link>
        </p>
      </div>

      <div className="relative hidden overflow-hidden bg-ink lg:sticky lg:top-0 lg:block lg:h-dvh">
        <Image
          src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1"
          alt="A barber trimming a client's beard in a dim, warm-lit shop"
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
        <div className="absolute inset-x-10 bottom-10 max-w-sm">
          <NextOpening />
        </div>
      </div>
    </div>
  );
}
