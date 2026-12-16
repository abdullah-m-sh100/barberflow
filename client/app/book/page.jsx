import { Suspense } from 'react';
import Header from '@/components/Header';
import BookingFlow from '@/components/booking/BookingFlow';

export const metadata = { title: 'Book a time — BarberFlow' };

export default function BookPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-5 pb-40 pt-10 sm:px-8 sm:pt-14 lg:pb-24">
        <Suspense>
          <BookingFlow />
        </Suspense>
      </main>
    </>
  );
}
