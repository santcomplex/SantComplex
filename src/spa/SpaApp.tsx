'use client';

import dynamic from 'next/dynamic';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import AdminSidebar from '@/app/admin/AdminSidebar';
import { pageTitles } from './routes';

const HomePage = dynamic(() => import('./pages/HomePage'), { ssr: false });
const AboutPage = dynamic(() => import('./pages/AboutPage'), { ssr: false });
const BusinessesPage = dynamic(() => import('./pages/BusinessesPage'), { ssr: false });
const ContactPage = dynamic(() => import('./pages/ContactPage'), { ssr: false });
const LocationPage = dynamic(() => import('./pages/LocationPage'), { ssr: false });
const LoginPage = dynamic(() => import('./pages/LoginPage'), { ssr: false });
const SpacesPage = dynamic(() => import('./pages/SpacesPage'), { ssr: false });
const AdminDashboard = dynamic(() => import('./pages/AdminDashboard'), { ssr: false });
const AdminBusinessesPage = dynamic(() => import('./pages/AdminBusinessesPage'), { ssr: false });
const AdminSpacesPage = dynamic(() => import('./pages/AdminSpacesPage'), { ssr: false });
const AdminEnquiriesPage = dynamic(() => import('./pages/AdminEnquiriesPage'), { ssr: false });

function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-wrap">
      <AdminSidebar />
      <main className="admin-main">{children}</main>
    </div>
  );
}

function NotFound() {
  return (
    <main className="container section text-center">
      <h1>Page not found</h1>
      <p>The page you requested does not exist.</p>
    </main>
  );
}

export default function SpaApp() {
  const pathname = usePathname() || '/';
  const title = pageTitles[pathname] || 'Sant Complex';

  useEffect(() => {
    document.title = title;
  }, [title]);

  useEffect(() => {
    if (!pathname.startsWith('/admin')) return;

    let active = true;
    fetch('/api/admin/session', { cache: 'no-store' })
      .then((response) => {
        if (!active) return;
        if (response.status === 401) {
          window.history.replaceState(null, '', '/login');
        } else if (!response.ok) {
          throw new Error(`Admin session check failed (${response.status})`);
        }
      })
      .catch((error: unknown) => {
        if (active) console.error('Failed to validate admin session:', error);
      });

    return () => {
      active = false;
    };
  }, [pathname]);

  let page: React.ReactNode;
  switch (pathname) {
    case '/':
      page = <HomePage />;
      break;
    case '/about':
      page = <AboutPage />;
      break;
    case '/businesses':
      page = <BusinessesPage />;
      break;
    case '/contact':
      page = <ContactPage />;
      break;
    case '/location':
      page = <LocationPage />;
      break;
    case '/login':
      page = <LoginPage />;
      break;
    case '/spaces':
      page = <SpacesPage />;
      break;
    case '/admin':
      page = <AdminLayout><AdminDashboard /></AdminLayout>;
      break;
    case '/admin/businesses':
      page = <AdminLayout><AdminBusinessesPage /></AdminLayout>;
      break;
    case '/admin/spaces':
      page = <AdminLayout><AdminSpacesPage /></AdminLayout>;
      break;
    case '/admin/enquiries':
      page = <AdminLayout><AdminEnquiriesPage /></AdminLayout>;
      break;
    default:
      page = <NotFound />;
  }

  return page;
}
