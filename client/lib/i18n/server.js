import { cookies } from 'next/headers';
import { DEFAULT_LOCALE, LOCALES, LOCALE_COOKIE } from './dict';

export async function getLocale() {
  const c = (await cookies()).get(LOCALE_COOKIE)?.value;
  return LOCALES.includes(c) ? c : DEFAULT_LOCALE;
}
