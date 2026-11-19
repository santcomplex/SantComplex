'use client';
import { usePathname } from 'next/navigation';

export function ConditionalPublicUI({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminOrLogin = pathname?.startsWith('/admin') || pathname?.startsWith('/login');

  if (isAdminOrLogin) return null;
  return <>{children}</>;
}
