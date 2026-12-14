import type { Metadata } from 'next';
import Link from 'next/link';
import { getSpaces } from '@/lib/data';
import SpaceCard from '@/components/SpaceCard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Available Spaces',
  description: 'Browse available commercial shops and office spaces for rent at Sant Complex, Goraya Road.',
};

export default async function SpacesPage() {
  const spaces = await getSpaces();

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
          {spaces.length === 0 ? (
            <div className="empty-state">
              <h3>No Spaces Currently Available</h3>
              <p>All units are presently occupied. Please contact us to join the waiting list for future vacancies.</p>
              <Link href="/contact" className="btn btn-primary" style={{ marginTop: '24px' }}>Contact Leasing Office</Link>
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
