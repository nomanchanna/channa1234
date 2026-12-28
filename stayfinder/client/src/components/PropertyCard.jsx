import { Link } from 'react-router-dom';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800';

export default function PropertyCard({ property }) {
  function handleImageError(e) {
    if (e.currentTarget.src !== FALLBACK_IMAGE) {
      e.currentTarget.src = FALLBACK_IMAGE;
    }
  }

  return (
    <Link to={`/property/${property._id}`} className="property-card">
      <div className="property-card-image-wrap">
        <img
          src={property.image || FALLBACK_IMAGE}
          alt={property.title}
          className="property-card-image"
          onError={handleImageError}
          loading="lazy"
        />
      </div>

      <div className="property-card-body">
        <div className="property-card-top">
          <h3 className="property-card-city">{property.city}</h3>
          <span className="property-card-type">{property.propertyType}</span>
        </div>

        <p className="property-card-title">{property.title}</p>

        <p className="property-card-meta">
          {property.bedrooms} {property.bedrooms === 1 ? 'bed' : 'beds'} ·{' '}
          {property.bathrooms}{' '}
          {property.bathrooms === 1 ? 'bath' : 'baths'}
        </p>

        <p className="property-card-price">
          <strong>${property.pricePerNight}</strong> <span>night</span>
        </p>
      </div>
    </Link>
  );
}
