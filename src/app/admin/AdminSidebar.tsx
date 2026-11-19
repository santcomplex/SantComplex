'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { logoutAdmin } from '../login/actions';

export default function AdminSidebar() {
  const pathname = usePathname();

  const isActive = (path: string) => {
    if (path === '/admin') return pathname === '/admin';
    return pathname.startsWith(path);
  };

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-header">
        <Link href="/admin" className="admin-sidebar-logo" style={{ textDecoration: 'none' }}>
          <Image src="/sant-complex-logo.jpg" alt="Sant Complex Logo" width={32} height={32} style={{ borderRadius: '4px' }} />
          <span>Sant Complex</span>
        </Link>
      </div>

      <nav className="admin-nav">
        <div className="admin-nav-section">Overview</div>
        <Link href="/admin" className={isActive('/admin') ? 'active' : ''}>
          Dashboard
        </Link>

        <div className="admin-nav-section">Management</div>
        <Link href="/admin/businesses" className={isActive('/admin/businesses') ? 'active' : ''}>
          Businesses
        </Link>
        <Link href="/admin/spaces" className={isActive('/admin/spaces') ? 'active' : ''}>
          Available Spaces
        </Link>

        <div className="admin-nav-section">Communication</div>
        <Link href="/admin/enquiries" className={isActive('/admin/enquiries') ? 'active' : ''}>
          Enquiries
        </Link>

        <div className="admin-nav-section">Account</div>
        <form action={logoutAdmin} style={{ margin: 0, padding: 0 }}>
          <button type="submit" style={{ color: 'rgba(255,255,255,.65)' }}>
            Sign Out
          </button>
        </form>
      </nav>

      <div className="admin-footer-link">
        <Link href="/">← Back to Website</Link>
      </div>
    </aside>
  );
}
