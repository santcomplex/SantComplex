import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AdminSidebar from '@/components/AdminSidebar';
import { pageDescriptions, pageTitles } from '@/routes';

import AboutPage from '@/pages/AboutPage';
import AdminBusinessesPage from '@/pages/AdminBusinessesPage';
import AdminDashboard from '@/pages/AdminDashboard';
import AdminEnquiriesPage from '@/pages/AdminEnquiriesPage';
import AdminSpacesPage from '@/pages/AdminSpacesPage';
import BusinessesPage from '@/pages/BusinessesPage';
import ContactPage from '@/pages/ContactPage';
import HomePage from '@/pages/HomePage';
import LocationPage from '@/pages/LocationPage';
import LoginPage from '@/pages/LoginPage';
import SpacesPage from '@/pages/SpacesPage';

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

export default function AppRoutes() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const title = pageTitles[pathname] || 'Sant Complex';
  const description = pageDescriptions[pathname] || 'Sant Complex — Goraya Road, Jandiala Manjki.';
  const isPublicPage = pathname in pageDescriptions;

  useEffect(() => {
    document.title = title;
    window.scrollTo({ top: 0, left: 0 });
    document.querySelector<HTMLMetaElement>('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector<HTMLMetaElement>('meta[name="robots"]')?.setAttribute(
      'content',
      isPublicPage ? 'index,follow' : 'noindex,nofollow'
    );
    document.querySelector('link[rel="canonical"]')?.setAttribute(
      'href',
      `https://santcomplex.com${pathname === '/' ? '/' : pathname}`
    );
    document.querySelector<HTMLMetaElement>('meta[property="og:title"]')?.setAttribute('content', title);
    document.querySelector<HTMLMetaElement>('meta[property="og:description"]')?.setAttribute('content', description);
    document.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.setAttribute(
      'content',
      `https://santcomplex.com${pathname === '/' ? '/' : pathname}`
    );
    document.querySelector<HTMLMetaElement>('meta[name="twitter:title"]')?.setAttribute('content', title);
    document.querySelector<HTMLMetaElement>('meta[name="twitter:description"]')?.setAttribute('content', description);
  }, [description, isPublicPage, pathname, title]);

  useEffect(() => {
    if (!pathname.startsWith('/admin')) return;

    let active = true;
    fetch('/api/admin/session', { cache: 'no-store' })
      .then((response) => {
        if (!active) return;
        if (response.status === 401) {
          navigate('/login', { replace: true });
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
  }, [navigate, pathname]);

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
