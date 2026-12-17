import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MyBookings from '@/components/bookings/MyBookings';
import { titleFor } from '@/lib/i18n/meta';

export const generateMetadata = titleFor('mine.title');

export default function BookingsPage() {
  return (
    <>
      <Header />
      <main className="mx-auto min-h-[70dvh] max-w-3xl px-5 pb-28 pt-10 sm:px-8 sm:pt-16">
        <MyBookings />
      </main>
      <Footer />
    </>
  );
}
