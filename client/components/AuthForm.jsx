'use client';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { api } from '@/lib/api';
import { saveSession } from '@/lib/session';

function Field({ label, error, trailing, className = '', ...props }) {
  return (
    <label className="relative block">
      <span className="text-[0.85rem] font-medium text-ink-soft">{label}</span>
      <input
        {...props}
        aria-invalid={!!error}
        className={`${className} mt-1.5 block h-11 w-full rounded-lg border bg-white px-3.5 text-[0.95rem] text-ink outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-muted/60 focus:border-ink focus:shadow-[0_0_0_3px_rgb(26_35_50/0.08)] ${
          error ? 'border-red-400' : 'border-line hover:border-ink/25'
        }`}
      />
      {trailing}
      {error && <span className="mt-1 block text-[0.8rem] text-red-600">{error}</span>}
    </label>
  );
}

/**
 * Sign in / create account. Used on /login and inline in the booking flow,
 * so a guest never loses the time they picked.
 */
export default function AuthForm({ initialMode = 'login', onDone, onModeChange, compact = false }) {
  const [mode, setModeState] = useState(initialMode);
  const [showPw, setShowPw] = useState(false);
  const setMode = (m) => { setModeState(m); onModeChange?.(m); };
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fields, setFields] = useState({});

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setFields({});
    const body = Object.fromEntries(new FormData(e.currentTarget));
    if (!body.phone) delete body.phone;
    try {
      const data = await api(`/auth/${mode === 'login' ? 'login' : 'register'}`, { method: 'POST', body });
      saveSession(data);
      onDone?.(data.user);
    } catch (err) {
      setError(err.message);
      setFields(Object.fromEntries(Object.entries(err.fields || {}).map(([k, v]) => [k, v[0]])));
    } finally {
      setBusy(false);
    }
  }

  const isLogin = mode === 'login';
  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {!isLogin && (
        <Field label="Full name" name="name" autoComplete="name" required error={fields.name} />
      )}
      <Field label="Email" name="email" type="email" autoComplete="email" required error={fields.email} />
      {!isLogin && (
        <Field label="Phone (optional)" name="phone" type="tel" autoComplete="tel" placeholder="07X XXX XXXX" error={fields.phone} />
      )}
      <Field
        label="Password"
        name="password"
        type={showPw ? 'text' : 'password'}
        className="pr-11"
        autoComplete={isLogin ? 'current-password' : 'new-password'}
        placeholder={isLogin ? '' : 'At least 8 characters'}
        required
        error={fields.password}
        trailing={
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            aria-label={showPw ? 'Hide password' : 'Show password'}
            className="absolute right-1.5 top-[1.95rem] grid size-8 place-items-center rounded-md text-muted transition-colors hover:text-ink"
          >
            {showPw ? <EyeOff size={17} strokeWidth={1.75} /> : <Eye size={17} strokeWidth={1.75} />}
          </button>
        }
      />

      {error && !Object.keys(fields).length && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[0.88rem] text-red-700">{error}</p>
      )}

      <button
        type="submit"
        disabled={busy}
        className={`h-11 w-full rounded-lg bg-ink font-medium text-white transition-[background-color,transform] duration-200 hover:bg-ink-soft active:scale-[0.99] disabled:opacity-60 ${compact ? '' : 'mt-2'}`}
      >
        {busy ? 'One moment…' : isLogin ? 'Sign in' : 'Create account'}
      </button>

      <p className="text-center text-[0.88rem] text-muted">
        {isLogin ? 'New here?' : 'Already have an account?'}{' '}
        <button
          type="button"
          onClick={() => { setMode(isLogin ? 'register' : 'login'); setError(''); setFields({}); }}
          className="font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
        >
          {isLogin ? 'Create an account' : 'Sign in'}
        </button>
      </p>
    </form>
  );
}
