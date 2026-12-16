'use client';
import { createContext, useContext, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { DICTS, LOCALE_COOKIE } from './dict';
import { makeFormatters } from '../time';
import { translateServerMessage } from './serverMessages';

const Ctx = createContext(null);

const lookup = (dict, key) => key.split('.').reduce((o, k) => (o == null ? o : o[k]), dict);
const fill = (s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`)) : s);

export function I18nProvider({ locale, children }) {
  const value = useMemo(() => {
    const dict = DICTS[locale];
    const t = (key, vars) => {
      const v = lookup(dict, key) ?? lookup(DICTS.en, key) ?? key;
      return typeof v === 'string' ? fill(v, vars) : v;
    };
    return {
      locale,
      dir: locale === 'ar' ? 'rtl' : 'ltr',
      t,
      fmt: makeFormatters(locale),
      serverMsg: (m) => translateServerMessage(m, locale),
    };
  }, [locale]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);

/** Switch language: persist in a cookie, then re-render server components. */
export function useSwitchLocale() {
  const router = useRouter();
  const { locale } = useI18n();
  return () => {
    const next = locale === 'ar' ? 'en' : 'ar';
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = next;
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
    router.refresh();
  };
}
