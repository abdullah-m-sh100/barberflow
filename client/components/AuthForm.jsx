'use client';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { api } from '@/lib/api';
import { saveSession } from '@/lib/session';
import { useI18n } from '@/lib/i18n/I18nProvider';
import Field from './ui/Field';
import Notice from './ui/Notice';
import Button from './ui/Button';

/** Sign in / create account. Used on /login and inside the booking flow. */
export default function AuthForm({ initialMode = 'login', onDone, onModeChange }) {
  const { t, serverMsg } = useI18n();
  const [mode, setModeState] = useState(initialMode);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fields, setFields] = useState({});
  const [showPw, setShowPw] = useState(false);
  const isLogin = mode === 'login';

  const setMode = (m) => { setModeState(m); setError(''); setFields({}); onModeChange?.(m); };

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setFields({});
    const body = Object.fromEntries(new FormData(e.currentTarget));
    if (!body.phone) delete body.phone;
    try {
      const data = await api(`/auth/${isLogin ? 'login' : 'register'}`, { method: 'POST', body });
      saveSession(data);
      onDone?.(data.user);
    } catch (err) {
      setError(serverMsg(err.message));
      setFields(Object.fromEntries(Object.entries(err.fields || {}).map(([k, v]) => [k, serverMsg(v[0])])));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      {!isLogin && <Field label={t('auth.name')} name="name" autoComplete="name" required error={fields.name} />}
      <Field label={t('auth.email')} name="email" type="email" dir="ltr" autoComplete="email" required error={fields.email} inputClassName="text-start rtl:text-right" />
      {!isLogin && <Field label={t('auth.phone')} name="phone" type="tel" dir="ltr" autoComplete="tel" placeholder="07X XXX XXXX" error={fields.phone} inputClassName="rtl:text-right" />}
      <Field
        label={t('auth.password')}
        name="password"
        type={showPw ? 'text' : 'password'}
        autoComplete={isLogin ? 'current-password' : 'new-password'}
        placeholder={isLogin ? '' : t('auth.passwordHint')}
        required
        error={fields.password}
        inputClassName="pe-12"
        trailing={
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            aria-label={showPw ? t('auth.hide') : t('auth.show')}
            className="absolute end-1.5 top-[2.15rem] grid size-9 place-items-center rounded-sm text-muted transition-colors hover:text-cream"
          >
            {showPw ? <EyeOff size={18} strokeWidth={1.6} /> : <Eye size={18} strokeWidth={1.6} />}
          </button>
        }
      />

      {error && !Object.keys(fields).length && <Notice tone="error">{error}</Notice>}

      <Button type="submit" size="lg" disabled={busy} className="mt-2 w-full">
        {busy ? t('auth.busy') : isLogin ? t('auth.submitLogin') : t('auth.submitRegister')}
      </Button>

      <p className="text-center text-[0.9rem] text-muted">
        {isLogin ? t('auth.newHere') : t('auth.haveAccount')}{' '}
        <button type="button" onClick={() => setMode(isLogin ? 'register' : 'login')} className="font-medium text-brass underline decoration-brass/40 underline-offset-4 hover:decoration-brass">
          {isLogin ? t('auth.toRegister') : t('auth.toLogin')}
        </button>
      </p>
    </form>
  );
}
