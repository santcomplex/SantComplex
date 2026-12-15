import Image from 'next/image';
import ClientLink from './ClientLink';
import type { Space } from '@/lib/data';

export default function SpaceCard({ space }: { space: Space }) {
  const facilities = space.basicFacilities?.replace(/dedicated parking/gi, 'shared parking');
  const area = space.area
    ? `${Number.isFinite(Number(space.area)) ? Number(space.area).toLocaleString('en-IN') : space.area} sq ft`
    : null;

  return (
    <article className="card">
      <div className="space-card-image">
        {space.photoUrl ? (
          <Image
            src={space.photoUrl}
            alt={`Photo of available commercial unit ${space.unitNumber}`}
            fill
            unoptimized
            sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw"
            style={{ objectFit: 'cover' }}
          />
        ) : (
          <div className="card-img-placeholder"><span className="initials">SC</span></div>
        )}
        <span className="card-tag card-tag-green">Available</span>
      </div>
      <div className="card-body">
        <div className="card-meta">
          <span>{space.floor} floor</span>
          <span>Unit {space.unitNumber}</span>
          {area && <span>{area}</span>}
        </div>
        <h3 className="card-title">Unit {space.unitNumber}</h3>

        {space.monthlyRent && (
          <div className="space-rent">
            <span className="space-rent-label">Expected monthly rent</span>
            <span className="space-rent-value">₹{space.monthlyRent.toLocaleString('en-IN')}</span>
            <span className="space-rent-note">Final terms can be discussed in person.</span>
          </div>
        )}

        {facilities && <p className="card-text">{facilities}</p>}

        {space.updatedAt && (
          <p className="space-updated">
            Listing updated {new Date(space.updatedAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </p>
        )}
      </div>
      <div className="card-footer space-card-footer">
        <ClientLink href={`/contact?space=${encodeURIComponent(space.unitNumber)}`} className="btn btn-primary btn-sm">
          Enquire about this unit
        </ClientLink>
      </div>
    </article>
  );
}
