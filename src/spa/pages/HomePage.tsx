'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import ClientLink from '@/components/ClientLink';
import SpaceCard from '@/components/SpaceCard';
import { fetchJson } from '@/spa/api';
import type { Space } from '@/lib/data';

type Stats = { businesses: number; availableSpaces: number };

export default function HomePage() {
  const [stats, setStats] = useState<Stats>({ businesses: 0, availableSpaces: 0 });
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchJson<Stats>('/api/stats'),
      fetchJson<Space[]>('/api/spaces'),
    ])
      .then(([nextStats, nextSpaces]) => {
        if (!active) return;
        setStats(nextStats);
        setSpaces(nextSpaces);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Failed to load home page data.');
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
      {/* Hero */}
      <section className="hero">
        <div className="container hero-inner">
          <div>
            <p className="hero-eyebrow">Goraya Road, Jandiala Manjki</p>
            <h1>
              The Heart of<br />
              <span>Local Commerce</span>
            </h1>
            <p>
              Sant Complex is a well-established commercial hub hosting a
              diverse community of businesses across retail, services, and
              professional sectors.
            </p>
            <div className="hero-actions">
              <ClientLink href="/businesses" className="btn btn-primary btn-lg">View Businesses</ClientLink>
              <ClientLink href="/spaces" className="btn btn-outline-white btn-lg">Spaces Available</ClientLink>
            </div>
          </div>
          <div className="hero-logo-side">
            <Image src="/sant-complex-logo.jpg" alt="Sant Complex" width={360} height={360} priority style={{ borderRadius: '16px', boxShadow: 'var(--shadow-lg)' }} />
          </div>
        </div>

        {/* Stats strip */}
        <div className="hero-strip">
          <div className="container">
            <div className="hero-strip-inner">
              <div className="strip-stat">
                <div className="strip-stat-value">{stats.businesses}+</div>
                <div className="strip-stat-label">Active Businesses</div>
              </div>
              <div className="strip-stat">
                <div className="strip-stat-value">{stats.availableSpaces}</div>
                <div className="strip-stat-label">Spaces Available</div>
              </div>
              <div className="strip-stat">
                <div className="strip-stat-value">G+1</div>
                <div className="strip-stat-label">Floors</div>
              </div>
              <div className="strip-stat">
                <div className="strip-stat-value">Prime</div>
                <div className="strip-stat-label">Goraya Road Location</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Sant Complex */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <p className="section-eyebrow">Why Sant Complex</p>
            <div className="accent-line"></div>
            <h2>Built for Business Growth</h2>
            <p>A professionally managed commercial complex providing everything your business needs to thrive.</p>
          </div>
          <div className="feature-grid">
            <div className="feature-item">
              <p className="feature-item-num">01</p>
              <div className="feature-accent-bar" style={{ background: 'var(--blue)' }}></div>
              <h3>Prime Main Road Location</h3>
              <p>Situated on the busy Goraya Road in Jandiala Manjki, ensuring excellent visibility and consistent foot traffic.</p>
            </div>
            <div className="feature-item">
              <p className="feature-item-num">02</p>
              <div className="feature-accent-bar" style={{ background: 'var(--red)' }}></div>
              <h3>Established Business Community</h3>
              <p>Join a network of successful businesses under one roof, creating a natural ecosystem that draws customers.</p>
            </div>
            <div className="feature-item">
              <p className="feature-item-num">03</p>
              <div className="feature-accent-bar" style={{ background: 'var(--gold)' }}></div>
              <h3>Shared Parking</h3>
              <p>Shared parking is available for tenants and visitors.</p>
            </div>
            <div className="feature-item">
              <p className="feature-item-num">04</p>
              <div className="feature-accent-bar" style={{ background: 'var(--orange)' }}></div>
              <h3>Secure Premises</h3>
              <p>Security is available at the complex for tenants and visitors.</p>
            </div>
            <div className="feature-item">
              <p className="feature-item-num">05</p>
              <div className="feature-accent-bar" style={{ background: 'var(--blue)' }}></div>
              <h3>Modern Facilities</h3>
              <p>Water and security are available. Electricity is billed to tenants; generator use is available at additional rent.</p>
            </div>
            <div className="feature-item">
              <p className="feature-item-num">06</p>
              <div className="feature-accent-bar" style={{ background: 'var(--red)' }}></div>
              <h3>Flexible Space Options</h3>
              <p>Ground and first floor units in various sizes — from compact retail shops to spacious commercial offices.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-sm">
        <div className="container">
          <div className="section-header">
            <p className="section-eyebrow">Leasing</p>
            <div className="accent-line"></div>
            <h2>Spaces Currently Available</h2>
            <p>See current unit photos, floor, area, and expected rent. Final rental terms can be discussed in person.</p>
          </div>
          {error ? (
            <div className="alert alert-error" role="alert">{error}</div>
          ) : loading ? (
            <p aria-live="polite">Loading spaces…</p>
          ) : spaces.length > 0 ? (
            <>
              <div className="card-grid-3">
                {spaces.map((space) => <SpaceCard key={space.id} space={space} />)}
              </div>
              <div className="home-spaces-link">
                <ClientLink href="/spaces" className="btn btn-outline">View all available spaces</ClientLink>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <h3>No spaces currently listed</h3>
              <p>Contact the leasing office to ask about upcoming availability.</p>
              <ClientLink href="/contact" className="btn btn-primary" style={{ marginTop: '20px' }}>Contact Leasing</ClientLink>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-banner">
        <div className="container text-center">
          <h2>Interested in a Space at Sant Complex?</h2>
          <p>Contact us today to enquire about available units or to learn more about our commercial community.</p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <ClientLink href="/spaces" className="btn btn-primary btn-lg">View Available Spaces</ClientLink>
            <ClientLink href="/contact" className="btn btn-outline-white btn-lg">Get in Touch</ClientLink>
          </div>
        </div>
      </section>
    </>
  );
}
