import { Suspense } from 'react';
import LoginForm from '@/components/admin/LoginForm';

export const metadata = {
  title: { absolute: 'Admin Login' },
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
