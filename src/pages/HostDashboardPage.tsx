import { useState, type FormEvent } from 'react';
import {
  addProperty,
  editProperty,
  listHostBookings,
  listHostProperties,
  removeProperty,
} from '../data/store';
import type { Property, PropertyType, RouteState, SafeUser } from '../types';

const PROPERTY_TYPES: PropertyType[] = [
  'Apartment',
  'House',
  'Villa',
  'Cabin',
  'Studio',
  'Room',
];

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=600&q=80';

const EMPTY_FORM = {
  title: '',
  description: '',
  city: '',
  address: '',
  pricePerNight: '',
  propertyType: 'Apartment' as PropertyType,
  bedrooms: 1,
  bathrooms: 1,
  amenities: '',
  image: '',
};

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

interface HostDashboardPageProps {
  user: SafeUser | null;
  onNavigate: (next: RouteState) => void;
}

export default function HostDashboardPage({
  user,
  onNavigate,
}: HostDashboardPageProps) {
  const [activeTab, setActiveTab] = useState<'properties' | 'bookings'>(
    'properties'
  );
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [version, setVersion] = useState(0);

  if (!user) {
    return (
      <div className="sf-container sf-page">
        <div className="sf-state-box">
          <h2>Please log in</h2>
          <p>Sign in with a host account to manage properties and bookings.</p>
          <button
            type="button"
            className="sf-btn sf-btn-primary sf-btn-sm"
            onClick={() => onNavigate({ page: 'login' })}
          >
            Log in
          </button>
        </div>
      </div>
    );
  }

  if (user.role !== 'host') {
    return (
      <div className="sf-container sf-page">
        <div className="sf-state-box">
          <h2>Host account required</h2>
          <p>Only host accounts can list properties and view guest bookings.</p>
          <button
            type="button"
            className="sf-btn sf-btn-primary sf-btn-sm"
            onClick={() => onNavigate({ page: 'home' })}
          >
            Back to Explore
          </button>
        </div>
      </div>
    );
  }

  const properties = listHostProperties(user._id);
  const bookings = listHostBookings(user._id);

  function openEdit(property: Property) {
    setEditingId(property._id);
    setFormData({
      title: property.title,
      description: property.description,
      city: property.city,
      address: property.address,
      pricePerNight: String(property.pricePerNight),
      propertyType: property.propertyType,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      amenities: property.amenities.join(', '),
      image: property.image,
    });
    setShowForm(true);
    setActiveTab('properties');
    setError('');
    setSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError('');
    setSuccess('');
    try {
      const payload = {
        ...formData,
        pricePerNight: Number(formData.pricePerNight),
        bedrooms: Number(formData.bedrooms),
        bathrooms: Number(formData.bathrooms),
      };
      if (editingId) {
        editProperty(user, editingId, payload);
        setSuccess('Property updated successfully!');
      } else {
        addProperty(user, payload);
        setSuccess('Property published successfully!');
      }
      setShowForm(false);
      setEditingId(null);
      setFormData(EMPTY_FORM);
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save property.');
    }
  }

  function handleDelete(propertyId: string) {
    if (!user) return;
    setError('');
    setSuccess('');
    try {
      removeProperty(user, propertyId);
      setConfirmDeleteId(null);
      setSuccess('Property deleted successfully.');
      setVersion((v) => v + 1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not delete property.'
      );
    }
  }

  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const totalRevenue = confirmedBookings.reduce(
    (sum, b) => sum + Number(b.totalPrice || 0),
    0
  );

  return (
    <div className="sf-container sf-page" data-version={version}>
      <div className="sf-dashboard-top">
        <div>
          <h1>Host Dashboard</h1>
          <p className="sf-muted">
            Manage your listed properties and track guest bookings.
          </p>
        </div>
        <button
          type="button"
          className="sf-btn sf-btn-primary"
          onClick={() => {
            if (showForm) {
              setShowForm(false);
              setEditingId(null);
              setFormData(EMPTY_FORM);
            } else {
              setEditingId(null);
              setFormData(EMPTY_FORM);
              setShowForm(true);
            }
          }}
        >
          {showForm ? 'Close Form' : '+ Add Property'}
        </button>
      </div>

      <section className="sf-stats-grid">
        <div className="sf-stat-card">
          <span className="sf-stat-label">Total Properties</span>
          <strong className="sf-stat-value">{properties.length}</strong>
        </div>
        <div className="sf-stat-card">
          <span className="sf-stat-label">Total Bookings</span>
          <strong className="sf-stat-value">{bookings.length}</strong>
        </div>
        <div className="sf-stat-card">
          <span className="sf-stat-label">Confirmed Bookings</span>
          <strong className="sf-stat-value">{confirmedBookings.length}</strong>
        </div>
        <div className="sf-stat-card">
          <span className="sf-stat-label">Total Booking Amount</span>
          <strong className="sf-stat-value accent">
            ${totalRevenue.toLocaleString()}
          </strong>
        </div>
      </section>

      {error && <div className="sf-alert sf-alert-error">{error}</div>}
      {success && <div className="sf-alert sf-alert-success">{success}</div>}

      {showForm && (
        <section className="sf-form-card">
          <h2>{editingId ? 'Edit Property' : 'Add a New Property'}</h2>
          <form onSubmit={handleSave} className="sf-form">
            <div className="sf-form-grid">
              <div className="sf-field">
                <label htmlFor="hd-title">Title</label>
                <input
                  id="hd-title"
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, title: e.target.value }))
                  }
                  placeholder="Sunny Modern Apartment"
                  required
                />
              </div>

              <div className="sf-field">
                <label htmlFor="hd-type">Property Type</label>
                <select
                  id="hd-type"
                  value={formData.propertyType}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      propertyType: e.target.value as PropertyType,
                    }))
                  }
                >
                  {PROPERTY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sf-field">
                <label htmlFor="hd-city">City</label>
                <input
                  id="hd-city"
                  type="text"
                  value={formData.city}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, city: e.target.value }))
                  }
                  placeholder="Lahore"
                  required
                />
              </div>

              <div className="sf-field">
                <label htmlFor="hd-address">Address</label>
                <input
                  id="hd-address"
                  type="text"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, address: e.target.value }))
                  }
                  placeholder="123 Main Street"
                  required
                />
              </div>

              <div className="sf-field">
                <label htmlFor="hd-price">Price per Night ($)</label>
                <input
                  id="hd-price"
                  type="number"
                  min="0"
                  value={formData.pricePerNight}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      pricePerNight: e.target.value,
                    }))
                  }
                  placeholder="75"
                  required
                />
              </div>

              <div className="sf-field">
                <label htmlFor="hd-image">Image URL</label>
                <input
                  id="hd-image"
                  type="url"
                  value={formData.image}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, image: e.target.value }))
                  }
                  placeholder="https://images.unsplash.com/..."
                  required
                />
              </div>

              <div className="sf-field">
                <label htmlFor="hd-bed">Bedrooms</label>
                <input
                  id="hd-bed"
                  type="number"
                  min="0"
                  value={formData.bedrooms}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      bedrooms: Number(e.target.value),
                    }))
                  }
                  required
                />
              </div>

              <div className="sf-field">
                <label htmlFor="hd-bath">Bathrooms</label>
                <input
                  id="hd-bath"
                  type="number"
                  min="0"
                  value={formData.bathrooms}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      bathrooms: Number(e.target.value),
                    }))
                  }
                  required
                />
              </div>
            </div>

            <div className="sf-field">
              <label htmlFor="hd-amenities">Amenities (comma-separated)</label>
              <input
                id="hd-amenities"
                type="text"
                value={formData.amenities}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, amenities: e.target.value }))
                }
                placeholder="WiFi, Kitchen, Air Conditioning, Parking"
              />
            </div>

            <div className="sf-field">
              <label htmlFor="hd-desc">Description</label>
              <textarea
                id="hd-desc"
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Describe your place and neighborhood..."
                required
              />
            </div>

            <div className="sf-actions">
              <button type="submit" className="sf-btn sf-btn-primary">
                {editingId ? 'Save Changes' : 'Publish Property'}
              </button>
              <button
                type="button"
                className="sf-btn sf-btn-outline"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setFormData(EMPTY_FORM);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="sf-tabs">
        <button
          type="button"
          className={`sf-tab ${activeTab === 'properties' ? 'active' : ''}`}
          onClick={() => setActiveTab('properties')}
        >
          My Properties ({properties.length})
        </button>
        <button
          type="button"
          className={`sf-tab ${activeTab === 'bookings' ? 'active' : ''}`}
          onClick={() => setActiveTab('bookings')}
        >
          Guest Bookings ({bookings.length})
        </button>
      </div>

      {activeTab === 'properties' ? (
        properties.length === 0 ? (
          <div className="sf-state-box">
            <h2>No properties yet</h2>
            <p>Click &ldquo;+ Add Property&rdquo; to publish your first stay.</p>
          </div>
        ) : (
          <div className="sf-list">
            {properties.map((property) => (
              <article key={property._id} className="sf-item-card">
                <div className="sf-item-img-wrap">
                  <img
                    src={property.image || FALLBACK_IMAGE}
                    alt={property.title}
                    className="sf-item-img"
                  />
                </div>

                <div className="sf-item-content">
                  <div className="sf-item-header">
                    <div>
                      <h3>{property.title}</h3>
                      <p className="sf-muted">
                        {property.address}, {property.city} ·{' '}
                        {property.propertyType}
                      </p>
                    </div>
                    <strong>${property.pricePerNight}/night</strong>
                  </div>

                  <div className="sf-item-meta">
                    <span>{property.bedrooms} beds</span>
                    <span>{property.bathrooms} baths</span>
                    <span>{property.amenities.length} amenities</span>
                  </div>

                  <div className="sf-actions">
                    <button
                      type="button"
                      className="sf-btn sf-btn-outline sf-btn-sm"
                      onClick={() =>
                        onNavigate({
                          page: 'property',
                          propertyId: property._id,
                        })
                      }
                    >
                      View
                    </button>
                    <button
                      type="button"
                      className="sf-btn sf-btn-outline sf-btn-sm"
                      onClick={() => openEdit(property)}
                    >
                      Edit
                    </button>

                    {confirmDeleteId === property._id ? (
                      <>
                        <button
                          type="button"
                          className="sf-btn sf-btn-danger sf-btn-sm"
                          onClick={() => handleDelete(property._id)}
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          className="sf-btn sf-btn-outline sf-btn-sm"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="sf-btn sf-btn-danger-outline sf-btn-sm"
                        onClick={() => setConfirmDeleteId(property._id)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )
      ) : bookings.length === 0 ? (
        <div className="sf-state-box">
          <h2>No guest bookings yet</h2>
          <p>Bookings made for your properties will appear here.</p>
        </div>
      ) : (
        <div className="sf-list">
          {bookings.map((booking) => (
            <article key={booking._id} className="sf-item-card">
              <div className="sf-item-img-wrap">
                <img
                  src={booking.property?.image || FALLBACK_IMAGE}
                  alt={booking.property?.title || 'Property'}
                  className="sf-item-img"
                />
              </div>

              <div className="sf-item-content">
                <div className="sf-item-header">
                  <div>
                    <h3>{booking.property?.title || 'Deleted property'}</h3>
                    <p className="sf-muted">
                      Guest: <strong>{booking.user?.name || 'Unknown'}</strong> (
                      {booking.user?.email || 'No email'})
                    </p>
                  </div>
                  <span className={`sf-status sf-status-${booking.status}`}>
                    {booking.status}
                  </span>
                </div>

                <div className="sf-item-meta">
                  <span>
                    <strong>Check-in:</strong> {formatDate(booking.checkIn)}
                  </span>
                  <span>
                    <strong>Check-out:</strong> {formatDate(booking.checkOut)}
                  </span>
                  <span>
                    <strong>Nights:</strong> {booking.totalNights}
                  </span>
                  <span>
                    <strong>Total:</strong> ${booking.totalPrice}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
