import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard';
import SearchBar from '../components/SearchBar';
import { getProperties } from '../services/propertyService';

export default function HomePage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hasActiveFilters, setHasActiveFilters] = useState(false);

  async function loadProperties(filters = {}) {
    try {
      setLoading(true);
      setError('');
      const data = await getProperties(filters);
      setProperties(data.properties);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to load properties. Please make sure the backend server is running.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProperties();
  }, []);

  function handleSearch(filters) {
    setHasActiveFilters(Object.keys(filters).length > 0);
    loadProperties(filters);
  }

  function handleClear() {
    setHasActiveFilters(false);
    loadProperties({});
  }

  return (
    <div className="container page-content">
      <section className="hero-banner">
        <h1>Find your next stay</h1>
        <p>
          Discover comfortable apartments, houses, villas, and rooms hosted by
          local owners.
        </p>
      </section>

      <SearchBar onSearch={handleSearch} onClear={handleClear} />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="state-box">
          <p>Loading stays...</p>
        </div>
      ) : properties.length === 0 ? (
        <div className="state-box">
          {hasActiveFilters ? (
            <>
              <h2>No matching stays found</h2>
              <p>Try a different city, property type, or price range.</p>
              <button
                type="button"
                onClick={handleClear}
                className="btn btn-primary btn-sm"
              >
                Show all properties
              </button>
            </>
          ) : (
            <>
              <h2>No properties listed yet</h2>
              <p>
                Register as a host and add your first listing to see it appear
                here.
              </p>
              <Link to="/register" className="btn btn-primary btn-sm">
                Become a Host
              </Link>
            </>
          )}
        </div>
      ) : (
        <section>
          <div className="section-header">
            <h2>{hasActiveFilters ? 'Filtered results' : 'Explore stays'}</h2>
            <span className="result-count">
              {properties.length}{' '}
              {properties.length === 1 ? 'property' : 'properties'} available
            </span>
          </div>

          <div className="property-grid">
            {properties.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
