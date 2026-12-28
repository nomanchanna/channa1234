import { useState } from 'react';

const PROPERTY_TYPES = [
  'All',
  'Apartment',
  'House',
  'Villa',
  'Cabin',
  'Studio',
  'Room',
];

export default function SearchBar({ onSearch, onClear }) {
  const [city, setCity] = useState('');
  const [propertyType, setPropertyType] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  function handleSubmit(e) {
    e.preventDefault();

    const filters = {};
    if (city.trim()) filters.city = city.trim();
    if (propertyType !== 'All') filters.propertyType = propertyType;
    if (minPrice !== '') filters.minPrice = minPrice;
    if (maxPrice !== '') filters.maxPrice = maxPrice;

    onSearch(filters);
  }

  function handleReset() {
    setCity('');
    setPropertyType('All');
    setMinPrice('');
    setMaxPrice('');
    onClear();
  }

  return (
    <form onSubmit={handleSubmit} className="search-bar">
      <div className="search-field">
        <label htmlFor="search-city">City</label>
        <input
          id="search-city"
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Search city..."
        />
      </div>

      <div className="search-field">
        <label htmlFor="search-type">Property Type</label>
        <select
          id="search-type"
          value={propertyType}
          onChange={(e) => setPropertyType(e.target.value)}
        >
          {PROPERTY_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <div className="search-field search-field-sm">
        <label htmlFor="search-min">Min Price ($)</label>
        <input
          id="search-min"
          type="number"
          min="0"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          placeholder="0"
        />
      </div>

      <div className="search-field search-field-sm">
        <label htmlFor="search-max">Max Price ($)</label>
        <input
          id="search-max"
          type="number"
          min="0"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="500"
        />
      </div>

      <div className="search-actions">
        <button type="submit" className="btn btn-primary">
          Search
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="btn btn-outline"
        >
          Clear
        </button>
      </div>
    </form>
  );
}
