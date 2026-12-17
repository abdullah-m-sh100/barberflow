import { getLocale } from './server';
import { DICTS } from './dict';

/** Page <title> in the visitor's language. */
export function titleFor(key) {
  return async function generateMetadata() {
    const d = DICTS[await getLocale()];
    const label = key.split('.').reduce((o, k) => o?.[k], d);
    return { title: `${label} — ${d.brand.name}` };
  };
}
