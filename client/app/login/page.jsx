import { Suspense } from 'react';
import LoginView from '@/components/LoginView';
import { titleFor } from '@/lib/i18n/meta';

export const generateMetadata = titleFor('auth.submitLogin');

export default function LoginPage() {
  return (
    <Suspense>
      <LoginView />
    </Suspense>
  );
}
