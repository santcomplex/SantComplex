'use client';
import { useState } from 'react';
import Image from "next/image"

type Business = {
  id: string; name: string; category: string; floor: string;
  unit?: string | null; logoUrl?: string | null; description?: string | null; contactInfo?: string | null;
};

export default function BusinessList({ businesses, categories }: { businesses: Business[], categories: string[] }) {
  const [selectedCat, setSelectedCat] = useState<string>('All');
  const [selectedFloor, setSelectedFloor] = useState<string>('All');
  const [query, setQuery] = useState('');
  const floors = Array.from(new Set(businesses.map((business) => business.floor))).sort();
  const categoryOptions = Array.from(new Set(['All', ...categories]));

  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filtered = businesses.filter((business) => {
    const matchesCategory = selectedCat === 'All' || business.category === selectedCat;
    const matchesFloor = selectedFloor === 'All' || business.floor === selectedFloor;
    const searchableText = [business.name, business.category, business.floor, business.unit]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase();

    return matchesCategory && matchesFloor && searchableText.includes(normalizedQuery);
  });

  return (
    <>
      <div className="filter-bar">
        <div className="directory-controls">
          <label className="form-group directory-search">
            <span className="form-label">Search businesses</span>
            <input
              type="search"
              className="form-input"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Name, category, or unit"
            />
          </label>
          <label className="form-group directory-floor">
            <span className="form-label">Floor</span>
            <select
              className="form-select"
              value={selectedFloor}
              onChange={(event) => setSelectedFloor(event.target.value)}
            >
              <option value="All">All floors</option>
              {floors.map((floor) => <option key={floor} value={floor}>{floor}</option>)}
            </select>
          </label>
        </div>
        <fieldset className="directory-category-filter">
          <legend className="form-label">Category</legend>
          <div className="directory-category-buttons">
            {categoryOptions.map((category) => (
              <button
                key={category}
                type="button"
                className={`badge directory-category-button ${selectedCat === category ? 'selected' : ''}`}
                aria-pressed={selectedCat === category}
                onClick={() => setSelectedCat(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <p className="directory-result-count" aria-live="polite">
        Showing {filtered.length} of {businesses.length} businesses
      </p>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <h3>No Businesses Found</h3>
          <p>Try changing your search or filters.</p>
        </div>
      ) : (
        <div className="card-grid-3">
          {filtered.map((b) => (
            <div key={b.id} className="card">
              {b.logoUrl ? (
                <div style={{ width: '100%', aspectRatio: '4 / 3', overflow: 'hidden', borderRadius: 'var(--radius) var(--radius) 0 0', background: 'var(--surface)' }}>
                  <Image
                    src={b.logoUrl}
                    alt={`${b.name} logo`}
                    width={400}
                    height={300}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
              ) : (
                <div style={{ width: '100%', aspectRatio: '4 / 3', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--surface)', borderRadius: 'var(--radius) var(--radius) 0 0', fontSize: '3rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  {b.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="card-body">
                <div className="card-category">{b.category}</div>
                <h3 className="card-title">{b.name}</h3>
                <div className="card-meta">
                  <span>Floor: {b.floor}</span>
                  {b.unit && <span>Unit: {b.unit}</span>}
                </div>
                {b.description && <p className="card-text">{b.description}</p>}
              </div>
              {b.contactInfo && (
                <div className="card-footer" style={{ background: '#FAFAFA' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.05em' }}>
                    Contact
                  </span>
                  <a
                    href={`tel:${b.contactInfo.replace(/[^\d+]/g, '')}`}
                    style={{ fontSize: '14px', fontWeight: 600, color: 'var(--blue)', textDecoration: 'none' }}
                  >
                    {b.contactInfo}
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
