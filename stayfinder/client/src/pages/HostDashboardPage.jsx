import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getHostBookings } from '../services/bookingService';
import {
  createProperty,
  deleteProperty,
  getMyProperties,
  updateProperty,
} from '../services/propertyService';

const PROPERTY_TYPES = [
  'Apartment',
  'House',
  'Villa',
  'Cabin',
  'Studio',
  'Room',
];

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600';

const EMPTY_FORM = {
  title: '',
  description: '',
  city: '',
  address: '',
  pricePerNight: '',
  propertyType: 'Apartment',
  bedrooms: 1,
  bathrooms: 1,
  amenities: '',
  image: '',
};

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export default function HostDashboardPage() {
  const { user, loading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState('properties');
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Add / Edit form state
  const [showForm, setShowForm] = useState(false);
  const [editingPropertyId, setEditingPropertyId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Inline delete confirmation state (avoids browser confirm popup)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  async function loadDashboardData() {
    try {
      setLoading(true);
      setError('');
      const [propData, bookingData] = await Promise.all([
        getMyProperties(),
        getHostBookings(),
      ]);
      setProperties(propData.properties || []);
      setBookings(bookingData.bookings || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not load dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user && user.role === 'host') {
      loadDashboardData();
    }
  }, [user]);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function openAddForm() {
    setEditingPropertyId(null);
    setFormData(EMPTY_FORM);
    setShowForm(true);
    setError('');
    setSuccessMessage('');
  }

  function openEditForm(property) {
    setEditingPropertyId(property._id);
    setFormData({
      title: property.title,
      description: property.description,
      city: property.city,
      address: property.address,
      pricePerNight: property.pricePerNight,
      propertyType: property.propertyType,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      amenities: (property.amenities || []).join(', '),
      image: property.image,
    });
    setShowForm(true);
    setActiveTab('properties');
    setError('');
    setSuccessMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function closeForm() {
    setShowForm(false);
    setEditingPropertyId(null);
    setFormData(EMPTY_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setSaving(true);

    const payload = {
      ...formData,
      pricePerNight: Number(formData.pricePerNight),
      bedrooms: Number(formData.bedrooms),
      bathrooms: Number(formData.bathrooms),
    };

    try {
      if (editingPropertyId) {
        const data = await updateProperty(editingPropertyId, payload);
        setProperties((prev) =>
          prev.map((item) =>
            item._id === editingPropertyId ? data.property : item
          )
        );
        setSuccessMessage('Property updated successfully!');
      } else {
        const data = await createProperty(payload);
        setProperties((prev) => [data.property, ...prev]);
        setSuccessMessage('Property added successfully!');
      }
      closeForm();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not save property. Check inputs.'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(propertyId) {
    setError('');
    setSuccessMessage('');
    try {
      await deleteProperty(propertyId);
      setProperties((prev) => prev.filter((item) => item._id !== propertyId));
      setConfirmDeleteId(null);
      setSuccessMessage('Property deleted successfully.');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not delete property.'
      );
    }
  }

  if (authLoading) {
    return (
      <div className="container page-content">
        <div className="state-box">
          <p>Checking login status...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'host') {
    return (
      <div className="container page-content">
        <div className="state-box">
          <h2>Host account required</h2>
          <p>
            Only host accounts can list properties and view guest reservations.
          </p>
          <Link to="/" className="btn btn-primary btn-sm">
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const totalRevenue = confirmedBookings.reduce(
    (sum, b) => sum + Number(b.totalPrice || 0),
    0
  );

  return (
    <div className="container page-content">
      <div className="dashboard-top">
        <div>
          <h1>Host Dashboard</h1>
          <p className="muted-text">
            Manage your listed properties and track guest bookings.
          </p>
        </div>

        <button
          type="button"
          onClick={showForm ? closeForm : openAddForm}
          className="btn btn-primary"
        >
          {showForm ? 'Close Form' : '+ Add Property'}
        </button>
      </div>

      <section className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Properties</span>
          <strong className="stat-value">{properties.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Bookings</span>
          <strong className="stat-value">{bookings.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Confirmed Bookings</span>
          <strong className="stat-value">{confirmedBookings.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Booking Amount</span>
          <strong className="stat-value accent">
            ${totalRevenue.toLocaleString()}
          </strong>
        </div>
      </section>

      {error && <div className="alert alert-error">{error}</div>}
      {successMessage && (
        <div className="alert alert-success">{successMessage}</div>
      )}

      {showForm && (
        <section className="property-form-card">
          <h2>{editingPropertyId ? 'Edit Property' : 'Add a New Property'}</h2>

          <form onSubmit={handleSubmit} className="host-form">
            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="title">Title</label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Sunny Modern Apartment"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="propertyType">Property Type</label>
                <select
                  id="propertyType"
                  name="propertyType"
                  value={formData.propertyType}
                  onChange={handleChange}
                >
                  {PROPERTY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="city">City</label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Lahore"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="address">Address</label>
                <input
                  id="address"
                  name="address"
                  type="text"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="123 Main Street"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="pricePerNight">Price per Night ($)</label>
                <input
                  id="pricePerNight"
                  name="pricePerNight"
                  type="number"
                  min="0"
                  value={formData.pricePerNight}
                  onChange={handleChange}
                  placeholder="75"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="image">Image URL</label>
                <input
                  id="image"
                  name="image"
                  type="url"
                  value={formData.image}
                  onChange={handleChange}
                  placeholder="https://images.unsplash.com/..."
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="bedrooms">Bedrooms</label>
                <input
                  id="bedrooms"
                  name="bedrooms"
                  type="number"
                  min="0"
                  value={formData.bedrooms}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="bathrooms">Bathrooms</label>
                <input
                  id="bathrooms"
                  name="bathrooms"
                  type="number"
                  min="0"
                  value={formData.bathrooms}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="amenities">Amenities (comma-separated)</label>
              <input
                id="amenities"
                name="amenities"
                type="text"
                value={formData.amenities}
                onChange={handleChange}
                placeholder="WiFi, Kitchen, Air Conditioning, Parking"
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your place, neighborhood, and highlights..."
                required
              />
            </div>

            <div className="booking-item-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingPropertyId
                    ? 'Save Changes'
                    : 'Publish Property'}
              </button>
              <button
                type="button"
                onClick={closeForm}
                className="btn btn-outline"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="dashboard-tabs">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'properties' ? 'active' : ''}`}
          onClick={() => setActiveTab('properties')}
        >
          My Properties ({properties.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
          onClick={() => setActiveTab('bookings')}
        >
          Guest Bookings ({bookings.length})
        </button>
      </div>

      {loading ? (
        <div className="state-box">
          <p>Loading dashboard...</p>
        </div>
      ) : activeTab === 'properties' ? (
        properties.length === 0 ? (
          <div className="state-box">
            <h2>No properties yet</h2>
            <p>Click &ldquo;+ Add Property&rdquo; to create your first listing.</p>
          </div>
        ) : (
          <div className="booking-list">
            {properties.map((property) => (
              <article key={property._id} className="booking-item-card">
                <div className="booking-item-image-wrap">
                  <img
                    src={property.image || FALLBACK_IMAGE}
                    alt={property.title}
                    className="booking-item-image"
                  />
                </div>

                <div className="booking-item-content">
                  <div className="booking-item-header">
                    <div>
                      <h3>{property.title}</h3>
                      <p className="muted-text">
                        {property.address}, {property.city} ·{' '}
                        {property.propertyType}
                      </p>
                    </div>
                    <strong>${property.pricePerNight}/night</strong>
                  </div>

                  <div className="booking-item-meta">
                    <span>{property.bedrooms} beds</span>
                    <span>{property.bathrooms} baths</span>
                    <span>
                      {(property.amenities || []).length} amenities
                    </span>
                  </div>

                  <div className="booking-item-actions">
                    <Link
                      to={`/property/${property._id}`}
                      className="btn btn-outline btn-sm"
                    >
                      View
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEditForm(property)}
                      className="btn btn-outline btn-sm"
                    >
                      Edit
                    </button>

                    {confirmDeleteId === property._id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleDelete(property._id)}
                          className="btn btn-danger btn-sm"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="btn btn-outline btn-sm"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(property._id)}
                        className="btn btn-danger-outline btn-sm"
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
        <div className="state-box">
          <h2>No guest bookings yet</h2>
          <p>Bookings made for your properties will appear here.</p>
        </div>
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => (
            <article key={booking._id} className="booking-item-card">
              <div className="booking-item-image-wrap">
                <img
                  src={booking.property?.image || FALLBACK_IMAGE}
                  alt={booking.property?.title || 'Property'}
                  className="booking-item-image"
                />
              </div>

              <div className="booking-item-content">
                <div className="booking-item-header">
                  <div>
                    <h3>{booking.property?.title || 'Deleted property'}</h3>
                    <p className="muted-text">
                      Guest: <strong>{booking.user?.name || 'Unknown'}</strong> (
                      {booking.user?.email || 'No email'})
                    </p>
                  </div>
                  <span className={`status-text status-${booking.status}`}>
                    {booking.status}
                  </span>
                </div>

                <div className="booking-item-meta">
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
