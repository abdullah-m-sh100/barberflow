import Header from '@/components/Header';
import AdminDashboard from '@/components/admin/AdminDashboard';
import { titleFor } from '@/lib/i18n/meta';

export const generateMetadata = titleFor('admin.title');

export default function AdminPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1440px] px-5 pb-24 pt-8 sm:px-8 sm:pt-12 lg:px-12">
        <AdminDashboard />
      </main>
    </>
  );
}
