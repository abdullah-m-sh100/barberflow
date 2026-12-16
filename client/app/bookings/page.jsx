import Header from '@/components/Header';
import MyBookings from '@/components/bookings/MyBookings';

export const metadata = { title: 'My bookings — BarberFlow' };

export default function BookingsPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-5 pb-24 pt-10 sm:px-8 sm:pt-14">
        <MyBookings />
      </main>
    </>
  );
}
