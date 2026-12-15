'use client';

import { useEffect, useState } from 'react';
import ClientLink from '@/components/ClientLink';
import SpaceCard from '@/components/SpaceCard';
import { fetchJson } from '@/spa/api';
import type { Space } from '@/lib/data';

export default function SpacesPage() {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchJson<Space[]>('/api/spaces')
      .then((data) => {
        if (active) setSpaces(data);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Failed to load spaces.');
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
          <p className="page-hero-eyebrow">Leasing</p>
          <h1>Available Spaces</h1>
          <p style={{ margin: '12px auto 0' }}>
            Find the perfect shop or office for your business at Sant Complex.
          </p>
          <p className="space-terms-note">
            Shared parking, water, and security are available. Electricity is billed to tenants; generator use is available at additional rent. Expected rent is negotiable in person.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          {error ? (
            <div className="alert alert-error" role="alert">{error}</div>
          ) : loading ? (
            <p aria-live="polite">Loading spaces…</p>
          ) : spaces.length === 0 ? (
            <div className="empty-state">
              <h3>No Spaces Currently Available</h3>
              <p>All units are presently occupied. Please contact us to join the waiting list for future vacancies.</p>
              <ClientLink href="/contact" className="btn btn-primary" style={{ marginTop: '24px' }}>Contact Leasing Office</ClientLink>
            </div>
          ) : (
            <div className="card-grid-3">
              {spaces.map((space) => (
                <SpaceCard key={space.id} space={space} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
