'use client';
import { useEffect, useState } from 'react';
import type { Business } from '@/lib/data';
import ClientLink from '@/components/ClientLink';
import BusinessList from './BusinessList';
import { fetchJson } from '@/spa/api';

export default function BusinessesPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const categories = Array.from(new Set(businesses.map(b => b.category)));

  useEffect(() => {
    let active = true;
    fetchJson<Business[]>('/api/businesses')
      .then((data) => {
        if (active) setBusinesses(data);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Failed to load businesses.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <div className="page-hero">
        <div className="container text-center">
          <p className="page-hero-eyebrow">Directory</p>
          <h1>Our Businesses</h1>
          <p style={{ margin: '12px auto 0' }}>
            Discover the established businesses that make Sant Complex a thriving commercial hub.
          </p>
          <p className="directory-hours-note">
            Complex hours: Monday-Saturday, 9:00 am-7:00 pm. Individual businesses and facilities may keep different hours.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          {error ? (
            <div className="alert alert-error" role="alert">{error}</div>
          ) : loading ? (
            <p aria-live="polite">Loading businesses…</p>
          ) : businesses.length === 0 ? (
            <div className="empty-state">
              <h3>Directory Updating</h3>
              <p>We are currently updating our business directory. Please check back soon.</p>
            </div>
          ) : (
            <BusinessList businesses={businesses} categories={categories} />
          )}
        </div>
      </section>
      
      <section className="cta-banner red">
        <div className="container text-center">
          <h2>Looking for Commercial Space?</h2>
          <p>Join our thriving business community. Explore our available retail and office spaces.</p>
          <ClientLink href="/spaces" className="btn btn-outline-white btn-lg">View Available Spaces</ClientLink>
        </div>
      </section>
    </>
  );
}
