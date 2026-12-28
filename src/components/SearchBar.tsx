import { useState, type FormEvent } from 'react';
import type { PropertyFilters } from '../types';

const PROPERTY_TYPES = [
  'All',
  'Apartment',
  'House',
  'Villa',
  'Cabin',
  'Studio',
  'Room',
];

interface SearchBarProps {
  onSearch: (filters: PropertyFilters) => void;
  onClear: () => void;
}

export default function SearchBar({ onSearch, onClear }: SearchBarProps) {
  const [city, setCity] = useState('');
  const [propertyType, setPropertyType] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const filters: PropertyFilters = {};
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
    <form onSubmit={handleSubmit} className="sf-search-bar">
      <div className="sf-field">
        <label htmlFor="preview-city">City</label>
        <input
          id="preview-city"
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Search city..."
        />
      </div>

      <div className="sf-field">
        <label htmlFor="preview-type">Property Type</label>
        <select
          id="preview-type"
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

      <div className="sf-field">
        <label htmlFor="preview-min">Min Price ($)</label>
        <input
          id="preview-min"
          type="number"
          min="0"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          placeholder="0"
        />
      </div>

      <div className="sf-field">
        <label htmlFor="preview-max">Max Price ($)</label>
        <input
          id="preview-max"
          type="number"
          min="0"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="500"
        />
      </div>

      <div className="sf-search-actions">
        <button type="submit" className="sf-btn sf-btn-primary">
          Search
        </button>
        <button
          type="button"
          className="sf-btn sf-btn-outline"
          onClick={handleReset}
        >
          Clear
        </button>
      </div>
    </form>
  );
}
