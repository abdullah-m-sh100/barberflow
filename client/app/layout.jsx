import { Bodoni_Moda, Manrope, IBM_Plex_Sans_Arabic } from 'next/font/google';
import { I18nProvider } from '@/lib/i18n/I18nProvider';
import { getLocale } from '@/lib/i18n/server';
import './globals.css';

const bodoni = Bodoni_Moda({ subsets: ['latin'], variable: '--font-bodoni', display: 'swap', axes: ['opsz'] });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' });
const plexAr = IBM_Plex_Sans_Arabic({ subsets: ['arabic'], weight: ['400', '500', '600'], variable: '--font-plex-ar', display: 'swap' });

export async function generateMetadata() {
  const ar = (await getLocale()) === 'ar';
  return {
    title: ar ? 'باربر فلو — احجز قصّتك بثوانٍ' : 'BarberFlow — Book your cut in seconds',
    description: ar
      ? 'شاهد الأوقات المتاحة فعلًا عند الحلاق واحجز قصّ الشعر أو الشعر واللحية بضغطات قليلة.'
      : 'See the real open times at the chair and book a haircut or haircut + beard in a few taps.',
    icons: {
      icon: [{ url: '/brand/icons/favicon.svg', type: 'image/svg+xml' }, { url: '/brand/icons/favicon.ico', sizes: '16x16 32x32 48x48' }],
      apple: '/brand/icons/apple-touch-icon-180.png',
    },
    manifest: '/manifest.webmanifest',
  };
}

export const viewport = { themeColor: '#121212', colorScheme: 'dark' };

export default async function RootLayout({ children }) {
  const locale = await getLocale();
  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} className={`${bodoni.variable} ${manrope.variable} ${plexAr.variable}`}>
      <body>
        <I18nProvider locale={locale}>{children}</I18nProvider>
      </body>
    </html>
  );
}
