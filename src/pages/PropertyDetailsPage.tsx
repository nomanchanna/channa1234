import { useState, type FormEvent } from 'react';
import { createReservation, getBookedRanges, getProperty } from '../data/store';
import type { PopulatedProperty, RouteState, SafeUser } from '../types';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80';
const MS_PER_DAY = 1000 * 60 * 60 * 24;

function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

function getNextDayString(dateString: string): string {
  const d = new Date(dateString);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().split('T')[0];
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function countNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0;
  const diff = Math.round(
    (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / MS_PER_DAY
  );
  return diff > 0 ? diff : 0;
}

interface PropertyDetailsPageProps {
  propertyId: string;
  user: SafeUser | null;
  onNavigate: (next: RouteState) => void;
}

export default function PropertyDetailsPage({
  propertyId,
  user,
  onNavigate,
}: PropertyDetailsPageProps) {
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');
  const [version, setVersion] = useState(0);

  let property: PopulatedProperty | null = null;
  try {
    property = getProperty(propertyId);
  } catch {
    property = null;
  }

  if (!property) {
    return (
      <div className="sf-container sf-page">
        <div className="sf-state-box">
          <h2>Property not found</h2>
          <p>The listing may have been removed by its host.</p>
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

  const bookedDates = getBookedRanges(property._id);
  const today = getTodayString();
  const nights = countNights(checkIn, checkOut);
  const total = nights * property.pricePerNight;

  function handleReserve(e: FormEvent) {
    e.preventDefault();
    if (!user || !property) return;
    setBookingError('');
    setBookingSuccess('');
    try {
      const booking = createReservation(user, property._id, checkIn, checkOut);
      setBookingSuccess(
        `Booking confirmed! ${booking.totalNights} ${
          booking.totalNights === 1 ? 'night' : 'nights'
        } for $${booking.totalPrice}.`
      );
      setCheckIn('');
      setCheckOut('');
      setVersion((v) => v + 1);
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : 'Could not complete booking.'
      );
    }
  }

  return (
    <div className="sf-container sf-page" data-version={version}>
      <button
        type="button"
        className="sf-back-link"
        onClick={() => onNavigate({ page: 'home' })}
      >
        &larr; Back to all stays
      </button>

      <div className="sf-details-header">
        <h1>{property.title}</h1>
        <p>
          {property.address}, {property.city}
        </p>
      </div>

      <div className="sf-details-img-wrap">
        <img
          src={property.image || FALLBACK_IMAGE}
          alt={property.title}
          className="sf-details-img"
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_IMAGE) {
              e.currentTarget.src = FALLBACK_IMAGE;
            }
          }}
        />
      </div>

      <div className="sf-details-layout">
        <div>
          <section className="sf-details-section">
            <h2>
              {property.propertyType} in {property.city}
            </h2>
            <p className="sf-muted">
              {property.bedrooms}{' '}
              {property.bedrooms === 1 ? 'bedroom' : 'bedrooms'} ·{' '}
              {property.bathrooms}{' '}
              {property.bathrooms === 1 ? 'bathroom' : 'bathrooms'}
            </p>
            {property.host && (
              <p>
                Hosted by <strong>{property.host.name}</strong> (
                {property.host.email})
              </p>
            )}
          </section>

          <section className="sf-details-section">
            <h3>About this place</h3>
            <p>{property.description}</p>
          </section>

          <section className="sf-details-section">
            <h3>What this place offers</h3>
            {property.amenities.length > 0 ? (
              <ul className="sf-amenities">
                {property.amenities.map((amenity, idx) => (
                  <li key={`${amenity}-${idx}`}>✓ {amenity}</li>
                ))}
              </ul>
            ) : (
              <p className="sf-muted">No amenities listed.</p>
            )}
          </section>
        </div>

        <aside className="sf-booking-card">
          <div className="sf-booking-price">
            <strong>${property.pricePerNight}</strong> <span>night</span>
          </div>

          {user?.role === 'host' ? (
            <div className="sf-host-summary">
              <div className="sf-host-summary-row">
                <span>Property type</span>
                <strong>{property.propertyType}</strong>
              </div>
              <div className="sf-host-summary-row">
                <span>Layout</span>
                <strong>
                  {property.bedrooms}{' '}
                  {property.bedrooms === 1 ? 'bed' : 'beds'} ·{' '}
                  {property.bathrooms}{' '}
                  {property.bathrooms === 1 ? 'bath' : 'baths'}
                </strong>
              </div>
              <div className="sf-host-summary-row">
                <span>Location</span>
                <strong>{property.city}</strong>
              </div>
              <div className="sf-host-summary-row">
                <span>Confirmed stays</span>
                <strong>{bookedDates.length}</strong>
              </div>
              {property.host && (
                <div className="sf-host-summary-row">
                  <span>Listed by</span>
                  <strong>
                    {property.host._id === user._id ? 'You' : property.host.name}
                  </strong>
                </div>
              )}

              <button
                type="button"
                className="sf-btn sf-btn-primary sf-btn-block"
                style={{ marginTop: '8px' }}
                onClick={() => onNavigate({ page: 'host' })}
              >
                {property.host?._id === user._id
                  ? 'Manage in Host Dashboard'
                  : 'Go to Host Dashboard'}
              </button>
            </div>
          ) : (
            <>
              {bookingError && (
                <div className="sf-alert sf-alert-error">{bookingError}</div>
              )}
              {bookingSuccess && (
                <div className="sf-alert sf-alert-success">
                  {bookingSuccess}{' '}
                  <button
                    type="button"
                    className="sf-link-btn"
                    onClick={() => onNavigate({ page: 'my-bookings' })}
                  >
                    View My Bookings
                  </button>
                </div>
              )}

              <form onSubmit={handleReserve} className="sf-form">
                <div className="sf-date-grid">
                  <div className="sf-field">
                    <label htmlFor="pv-checkin">Check-in</label>
                    <input
                      id="pv-checkin"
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

                  <div className="sf-field">
                    <label htmlFor="pv-checkout">Check-out</label>
                    <input
                      id="pv-checkout"
                      type="date"
                      min={getNextDayString(checkIn || today)}
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {nights > 0 && (
                  <div className="sf-breakdown">
                    <div className="sf-breakdown-row">
                      <span>
                        ${property.pricePerNight} × {nights}{' '}
                        {nights === 1 ? 'night' : 'nights'}
                      </span>
                      <span>${total}</span>
                    </div>
                    <div className="sf-breakdown-row sf-breakdown-total">
                      <strong>Total</strong>
                      <strong>${total}</strong>
                    </div>
                  </div>
                )}

                {!user ? (
                  <button
                    type="button"
                    className="sf-btn sf-btn-primary sf-btn-block"
                    onClick={() => onNavigate({ page: 'login' })}
                  >
                    Log in to reserve
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="sf-btn sf-btn-primary sf-btn-block"
                  >
                    Reserve
                  </button>
                )}
              </form>
            </>
          )}

          {bookedDates.length > 0 && (
            <div className="sf-booked-dates">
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
        </aside>
      </div>
    </div>
  );
}
