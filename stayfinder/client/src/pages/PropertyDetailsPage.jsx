import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  createBooking,
  getPropertyBookedDates,
} from '../services/bookingService';
import { getPropertyById } from '../services/propertyService';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200';
const MS_PER_DAY = 1000 * 60 * 60 * 24;

function getTodayString() {
  return new Date().toISOString().split('T')[0];
}

function getNextDayString(dateString) {
  const date = new Date(dateString);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().split('T')[0];
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function calculateNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diff = Math.round((end - start) / MS_PER_DAY);
  return diff > 0 ? diff : 0;
}

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [property, setProperty] = useState(null);
  const [bookedDates, setBookedDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Booking form state
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function loadBookedDates() {
    try {
      const data = await getPropertyBookedDates(id);
      setBookedDates(data.bookedDates || []);
    } catch (err) {
      // Non-blocking: backend still enforces overlap checks on submit
      setBookedDates([]);
    }
  }

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError('');
        const [propertyData, datesData] = await Promise.all([
          getPropertyById(id),
          getPropertyBookedDates(id).catch(() => ({ bookedDates: [] })),
        ]);
        setProperty(propertyData.property);
        setBookedDates(datesData.bookedDates || []);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Could not load property details.'
        );
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [id]);

  function handleImageError(e) {
    if (e.currentTarget.src !== FALLBACK_IMAGE) {
      e.currentTarget.src = FALLBACK_IMAGE;
    }
  }

  async function handleBookingSubmit(e) {
    e.preventDefault();
    setBookingError('');
    setBookingSuccess('');

    if (!checkIn || !checkOut) {
      setBookingError('Please select both check-in and check-out dates.');
      return;
    }

    const nights = calculateNights(checkIn, checkOut);
    if (nights < 1) {
      setBookingError('Check-out date must be after check-in date.');
      return;
    }

    try {
      setSubmitting(true);
      const data = await createBooking({
        propertyId: property._id,
        checkIn,
        checkOut,
      });

      setBookingSuccess(
        `Booking confirmed! ${data.booking.totalNights} ${
          data.booking.totalNights === 1 ? 'night' : 'nights'
        } for $${data.booking.totalPrice}.`
      );
      setCheckIn('');
      setCheckOut('');
      await loadBookedDates();
    } catch (err) {
      setBookingError(
        err.response?.data?.message ||
          'Could not complete booking. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="container page-content">
        <div className="state-box">
          <p>Loading property details...</p>
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="container page-content">
        <div className="state-box">
          <h2>Property not available</h2>
          <p>{error || 'The requested property could not be found.'}</p>
          <Link to="/" className="btn btn-primary btn-sm">
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  const today = getTodayString();
  const estimatedNights = calculateNights(checkIn, checkOut);
  const estimatedTotal = estimatedNights * property.pricePerNight;

  return (
    <div className="container page-content">
      <Link to="/" className="back-link">
        &larr; Back to all stays
      </Link>

      <div className="details-header">
        <h1>{property.title}</h1>
        <p className="details-location">
          {property.address}, {property.city}
        </p>
      </div>

      <div className="details-image-wrap">
        <img
          src={property.image || FALLBACK_IMAGE}
          alt={property.title}
          className="details-image"
          onError={handleImageError}
        />
      </div>

      <div className="details-layout">
        <div className="details-main">
          <section className="details-section">
            <h2>
              {property.propertyType} in {property.city}
            </h2>
            <p className="details-specs">
              {property.bedrooms}{' '}
              {property.bedrooms === 1 ? 'bedroom' : 'bedrooms'} ·{' '}
              {property.bathrooms}{' '}
              {property.bathrooms === 1 ? 'bathroom' : 'bathrooms'}
            </p>
            {property.host && (
              <p className="details-host">
                Hosted by <strong>{property.host.name}</strong> (
                {property.host.email})
              </p>
            )}
          </section>

          <section className="details-section">
            <h3>About this place</h3>
            <p className="details-description">{property.description}</p>
          </section>

          <section className="details-section">
            <h3>What this place offers</h3>
            {property.amenities && property.amenities.length > 0 ? (
              <ul className="amenities-grid">
                {property.amenities.map((amenity, index) => (
                  <li key={`${amenity}-${index}`} className="amenity-item">
                    ✓ {amenity}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted-text">No specific amenities listed.</p>
            )}
          </section>
        </div>

        <aside className="booking-card-wrap">
          <div className="booking-card">
            <div className="booking-card-price">
              <strong>${property.pricePerNight}</strong> <span>night</span>
            </div>

            {user?.role === 'host' ? (
              <div className="host-summary-box">
                <div className="host-summary-row">
                  <span>Property type</span>
                  <strong>{property.propertyType}</strong>
                </div>
                <div className="host-summary-row">
                  <span>Layout</span>
                  <strong>
                    {property.bedrooms}{' '}
                    {property.bedrooms === 1 ? 'bed' : 'beds'} ·{' '}
                    {property.bathrooms}{' '}
                    {property.bathrooms === 1 ? 'bath' : 'baths'}
                  </strong>
                </div>
                <div className="host-summary-row">
                  <span>Location</span>
                  <strong>{property.city}</strong>
                </div>
                <div className="host-summary-row">
                  <span>Confirmed stays</span>
                  <strong>{bookedDates.length}</strong>
                </div>
                {property.host && (
                  <div className="host-summary-row">
                    <span>Listed by</span>
                    <strong>
                      {property.host._id === user.id ? 'You' : property.host.name}
                    </strong>
                  </div>
                )}

                <Link
                  to="/host"
                  className="btn btn-primary btn-block"
                  style={{ marginTop: '8px' }}
                >
                  {property.host?._id === user.id
                    ? 'Manage in Host Dashboard'
                    : 'Go to Host Dashboard'}
                </Link>
              </div>
            ) : (
              <>
                {bookingError && (
                  <div className="alert alert-error">{bookingError}</div>
                )}

                {bookingSuccess && (
                  <div className="alert alert-success">
                    {bookingSuccess}{' '}
                    <Link to="/my-bookings" className="inline-link">
                      View My Bookings
                    </Link>
                  </div>
                )}

                <form onSubmit={handleBookingSubmit} className="booking-form">
                  <div className="date-inputs">
                    <div className="form-group">
                      <label htmlFor="checkIn">Check-in</label>
                      <input
                        id="checkIn"
                        type="date"
                        min={today}
                        value={checkIn}
                        onChange={(e) => {
                          const nextCheckIn = e.target.value;
                          setCheckIn(nextCheckIn);
                          if (checkOut && checkOut <= nextCheckIn) {
                            setCheckOut(getNextDayString(nextCheckIn));
                          }
                        }}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="checkOut">Check-out</label>
                      <input
                        id="checkOut"
                        type="date"
                        min={getNextDayString(checkIn || today)}
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  {estimatedNights > 0 && (
                    <div className="price-breakdown">
                      <div className="price-row">
                        <span>
                          ${property.pricePerNight} × {estimatedNights}{' '}
                          {estimatedNights === 1 ? 'night' : 'nights'}
                        </span>
                        <span>${estimatedTotal}</span>
                      </div>
                      <div className="price-row price-total">
                        <strong>Total</strong>
                        <strong>${estimatedTotal}</strong>
                      </div>
                    </div>
                  )}

                  {!user ? (
                    <Link to="/login" className="btn btn-primary btn-block">
                      Log in to reserve
                    </Link>
                  ) : (
                    <button
                      type="submit"
                      className="btn btn-primary btn-block"
                      disabled={submitting}
                    >
                      {submitting ? 'Confirming...' : 'Reserve'}
                    </button>
                  )}
                </form>
              </>
            )}

            {bookedDates.length > 0 && (
              <div className="unavailable-dates">
                <h4>Already booked dates</h4>
                <ul>
                  {bookedDates.map((range) => (
                    <li key={range._id}>
                      {formatDate(range.checkIn)} – {formatDate(range.checkOut)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
