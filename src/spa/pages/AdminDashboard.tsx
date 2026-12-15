'use client';

import { useEffect, useState } from 'react';
import ClientLink from '@/components/ClientLink';
import { fetchJson } from '@/spa/api';

type Stats = {
  totalBiz: number;
  hiddenBiz: number;
  availSpaces: number;
  occupiedSpaces: number;
  enquiries: number;
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchJson<Stats>('/api/admin/stats')
      .then(setStats)
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Failed to load dashboard.'));
  }, []);

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Dashboard</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '.9rem', margin: '4px 0 0' }}>
            Welcome to the Sant Complex Admin Panel
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {!stats && !error ? <p aria-live="polite">Loading dashboard…</p> : stats && <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-card-value">{stats.totalBiz}</div>
          <div className="stat-card-label">Total Businesses</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: '#B45309' }}>{stats.hiddenBiz}</div>
          <div className="stat-card-label">Hidden Businesses</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: '#16A34A' }}>{stats.availSpaces}</div>
          <div className="stat-card-label">Available Spaces</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value">{stats.occupiedSpaces}</div>
          <div className="stat-card-label">Occupied Spaces</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: '#DC2626' }}>{stats.enquiries}</div>
          <div className="stat-card-label">New Enquiries</div>
        </div>
      </div>}

      <div className="card-grid" style={{ marginTop: '2rem' }}>
        <ClientLink
          href="/admin/businesses"
          className="feature-card"
          style={{ display: 'block', textDecoration: 'none', background: 'var(--surface)', padding: '24px', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}
        >
          <h3 style={{ marginBottom: '8px' }}>Manage Businesses</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            Add, edit, hide, or remove businesses in the directory.
          </p>
        </ClientLink>
        <ClientLink
          href="/admin/spaces"
          className="feature-card"
          style={{ display: 'block', textDecoration: 'none', background: 'var(--surface)', padding: '24px', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}
        >
          <h3 style={{ marginBottom: '8px' }}>Manage Available Spaces</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            Add, update rental details, toggle occupied status, or remove units.
          </p>
        </ClientLink>
        <ClientLink
          href="/admin/enquiries"
          className="feature-card"
          style={{ display: 'block', textDecoration: 'none', background: 'var(--surface)', padding: '24px', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}
        >
          <h3 style={{ marginBottom: '8px' }}>Customer Enquiries</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            Review customer enquiries sent via the website and routed through FormSpree.
          </p>
        </ClientLink>
      </div>
    </div>
  );
}
