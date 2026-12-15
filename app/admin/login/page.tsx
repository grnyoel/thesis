import type { Metadata } from 'next';
import { AdminLoginForm } from '@/components/AdminLoginForm';

export const metadata: Metadata = {
  title: 'Login Admin',
  description:
    'Halaman autentikasi admin pengelola informasi GPIG Imanuel Kota Gorontalo.',
};

export default function AdminLoginPage() {
  return <AdminLoginForm />;
}
