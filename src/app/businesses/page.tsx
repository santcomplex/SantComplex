import type { Metadata } from 'next';
import { getBusinesses } from '@/lib/data';
import Link from 'next/link';
import BusinessList from './BusinessList';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Business Directory',
  description: 'Explore the diverse range of retail, service, and professional businesses operating at Sant Complex.',
};

export default async function BusinessesPage() {
  const businesses = await getBusinesses();
  const categories = Array.from(new Set(businesses.map(b => b.category)));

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
          {businesses.length === 0 ? (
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
          <Link href="/spaces" className="btn btn-outline-white btn-lg">View Available Spaces</Link>
        </div>
      </section>
    </>
  );
}
