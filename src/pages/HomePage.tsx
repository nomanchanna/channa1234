import { useState } from 'react';
import PropertyCard from '../components/PropertyCard';
import SearchBar from '../components/SearchBar';
import { listProperties } from '../data/store';
import type { PropertyFilters, RouteState } from '../types';

interface HomePageProps {
  onNavigate: (next: RouteState) => void;
}

export default function HomePage({ onNavigate }: HomePageProps) {
  const [filters, setFilters] = useState<PropertyFilters>({});
  const properties = listProperties(filters);
  const hasFilters = Object.keys(filters).length > 0;

  return (
    <div className="sf-container sf-page">
      <section className="sf-hero">
        <h1>Find your next stay</h1>
        <p>
          Discover comfortable apartments, houses, villas, and rooms hosted by
          local owners.
        </p>
      </section>

      <SearchBar
        onSearch={(nextFilters) => setFilters(nextFilters)}
        onClear={() => setFilters({})}
      />

      {properties.length === 0 ? (
        <div className="sf-state-box">
          <h2>No matching stays found</h2>
          <p>Try a different city, property type, or price range.</p>
          <button
            type="button"
            className="sf-btn sf-btn-primary sf-btn-sm"
            onClick={() => setFilters({})}
          >
            Show all properties
          </button>
        </div>
      ) : (
        <section>
          <div className="sf-section-header">
            <h2>{hasFilters ? 'Filtered results' : 'Explore stays'}</h2>
            <span className="sf-muted">
              {properties.length}{' '}
              {properties.length === 1 ? 'property' : 'properties'} available
            </span>
          </div>

          <div className="sf-grid">
            {properties.map((property) => (
              <PropertyCard
                key={property._id}
                property={property}
                onSelect={(id) =>
                  onNavigate({ page: 'property', propertyId: id })
                }
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
