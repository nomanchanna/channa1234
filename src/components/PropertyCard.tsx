import type { PopulatedProperty } from '../types';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80';

interface PropertyCardProps {
  property: PopulatedProperty;
  onSelect: (id: string) => void;
}

export default function PropertyCard({ property, onSelect }: PropertyCardProps) {
  return (
    <button
      type="button"
      className="sf-card"
      onClick={() => onSelect(property._id)}
    >
      <div className="sf-card-img-wrap">
        <img
          src={property.image || FALLBACK_IMAGE}
          alt={property.title}
          className="sf-card-img"
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_IMAGE) {
              e.currentTarget.src = FALLBACK_IMAGE;
            }
          }}
        />
      </div>

      <div className="sf-card-body">
        <div className="sf-card-top">
          <h3 className="sf-card-city">{property.city}</h3>
          <span className="sf-card-type">{property.propertyType}</span>
        </div>
        <p className="sf-card-title">{property.title}</p>
        <p className="sf-muted">
          {property.bedrooms} {property.bedrooms === 1 ? 'bed' : 'beds'} ·{' '}
          {property.bathrooms} {property.bathrooms === 1 ? 'bath' : 'baths'}
        </p>
        <p className="sf-card-price">
          <strong>${property.pricePerNight}</strong> <span>night</span>
        </p>
      </div>
    </button>
  );
}
