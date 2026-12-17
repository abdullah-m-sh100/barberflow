import { Suspense } from 'react';
import Header from '@/components/Header';
import BookingFlow from '@/components/booking/BookingFlow';
import { titleFor } from '@/lib/i18n/meta';

export const generateMetadata = titleFor('book.title');

export default function BookPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1200px] px-5 pb-40 pt-10 sm:px-8 sm:pt-16 lg:pb-28">
        <Suspense>
          <BookingFlow />
        </Suspense>
      </main>
    </>
  );
}
