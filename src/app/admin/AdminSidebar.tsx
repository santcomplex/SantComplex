'use client';

import Image from 'next/image';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import ClientLink from '@/components/ClientLink';

export default function AdminSidebar() {
  const pathname = usePathname();
  const [error, setError] = useState<string | null>(null);

  const isActive = (path: string) => {
    if (path === '/admin') return pathname === '/admin';
    return pathname.startsWith(path);
  };

  async function handleLogout() {
    setError(null);
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Failed to sign out.');
      }
      window.history.pushState(null, '', '/login');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Failed to sign out.');
    }
  }

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-header">
        <ClientLink href="/admin" className="admin-sidebar-logo" style={{ textDecoration: 'none' }}>
          <Image src="/sant-complex-logo.jpg" alt="Sant Complex Logo" width={32} height={32} style={{ borderRadius: '4px' }} />
          <span>Sant Complex</span>
        </ClientLink>
      </div>

      <nav className="admin-nav">
        <div className="admin-nav-section">Overview</div>
        <ClientLink href="/admin" className={isActive('/admin') ? 'active' : ''}>
          Dashboard
        </ClientLink>

        <div className="admin-nav-section">Management</div>
        <ClientLink href="/admin/businesses" className={isActive('/admin/businesses') ? 'active' : ''}>
          Businesses
        </ClientLink>
        <ClientLink href="/admin/spaces" className={isActive('/admin/spaces') ? 'active' : ''}>
          Available Spaces
        </ClientLink>

        <div className="admin-nav-section">Communication</div>
        <ClientLink href="/admin/enquiries" className={isActive('/admin/enquiries') ? 'active' : ''}>
          Enquiries
        </ClientLink>

        <div className="admin-nav-section">Account</div>
        {error && <p className="alert alert-error" role="alert">{error}</p>}
        <div style={{ margin: 0, padding: 0 }}>
          <button type="button" onClick={handleLogout} style={{ color: 'rgba(255,255,255,.65)' }}>
            Sign Out
          </button>
        </div>
      </nav>

      <div className="admin-footer-link">
        <ClientLink href="/">← Back to Website</ClientLink>
      </div>
    </aside>
  );
}
