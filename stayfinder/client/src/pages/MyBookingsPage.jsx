import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  cancelBooking,
  getMyBookings,
  updateBookingDates,
} from '../services/bookingService';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600';

function getTodayString() {
  return new Date().toISOString().split('T')[0];
}

function toInputDate(dateString) {
  return new Date(dateString).toISOString().split('T')[0];
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export default function MyBookingsPage() {
  const { user, loading: authLoading } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Inline date-editing state
  const [editingId, setEditingId] = useState(null);
  const [editCheckIn, setEditCheckIn] = useState('');
  const [editCheckOut, setEditCheckOut] = useState('');
  const [editError, setEditError] = useState('');
  const [saving, setSaving] = useState(false);

  // Inline cancellation confirmation state
  const [confirmCancelId, setConfirmCancelId] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  async function loadBookings() {
    try {
      setLoading(true);
      setError('');
      const data = await getMyBookings();
      setBookings(data.bookings || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not load your bookings.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) {
      loadBookings();
    }
  }, [user]);

  function startEditing(booking) {
    setConfirmCancelId(null);
    setEditingId(booking._id);
    setEditCheckIn(toInputDate(booking.checkIn));
    setEditCheckOut(toInputDate(booking.checkOut));
    setEditError('');
    setSuccessMessage('');
  }

  function stopEditing() {
    setEditingId(null);
    setEditCheckIn('');
    setEditCheckOut('');
    setEditError('');
  }

  async function handleSaveDates(e, bookingId) {
    e.preventDefault();
    setEditError('');
    setSuccessMessage('');

    try {
      setSaving(true);
      const data = await updateBookingDates(bookingId, {
        checkIn: editCheckIn,
        checkOut: editCheckOut,
      });

      setBookings((prev) =>
        prev.map((item) =>
          item._id === bookingId
            ? {
                ...item,
                checkIn: data.booking.checkIn,
                checkOut: data.booking.checkOut,
                totalNights: data.booking.totalNights,
                totalPrice: data.booking.totalPrice,
              }
            : item
        )
      );

      setSuccessMessage('Booking dates updated successfully!');
      stopEditing();
    } catch (err) {
      setEditError(
        err.response?.data?.message || 'Failed to update booking dates.'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleCancelBooking(bookingId) {
    setError('');
    setSuccessMessage('');

    try {
      setCancelling(true);
      const data = await cancelBooking(bookingId);

      setBookings((prev) =>
        prev.map((item) =>
          item._id === bookingId
            ? { ...item, status: data.booking.status }
            : item
        )
      );

      setConfirmCancelId(null);
      setSuccessMessage(
        'Booking cancelled. Those dates are now open for other guests.'
      );
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to cancel booking.'
      );
    } finally {
      setCancelling(false);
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

  const today = getTodayString();

  return (
    <div className="container page-content">
      <div className="page-header">
        <h1>My Bookings</h1>
        <p className="muted-text">
          View your stays and update your check-in or check-out dates.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {successMessage && (
        <div className="alert alert-success">{successMessage}</div>
      )}

      {loading ? (
        <div className="state-box">
          <p>Loading your bookings...</p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="state-box">
          <h2>No bookings yet</h2>
          <p>When you reserve a stay, it will appear here.</p>
          <Link to="/" className="btn btn-primary btn-sm">
            Explore stays
          </Link>
        </div>
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => {
            const prop = booking.property;
            const isEditing = editingId === booking._id;
            const isConfirmed = booking.status === 'confirmed';

            return (
              <article key={booking._id} className="booking-item-card">
                <div className="booking-item-image-wrap">
                  <img
                    src={prop?.image || FALLBACK_IMAGE}
                    alt={prop?.title || 'Deleted property'}
                    className="booking-item-image"
                  />
                </div>

                <div className="booking-item-content">
                  <div className="booking-item-header">
                    <div>
                      <h3>
                        {prop ? (
                          <Link
                            to={`/property/${prop._id}`}
                            className="booking-item-title-link"
                          >
                            {prop.title}
                          </Link>
                        ) : (
                          'Property no longer available'
                        )}
                      </h3>
                      {prop && (
                        <p className="muted-text">
                          {prop.address}, {prop.city}
                        </p>
                      )}
                    </div>

                    <span
                      className={`status-text status-${booking.status}`}
                    >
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
                      <strong>Duration:</strong> {booking.totalNights}{' '}
                      {booking.totalNights === 1 ? 'night' : 'nights'}
                    </span>
                    <span>
                      <strong>Total:</strong> ${booking.totalPrice}
                    </span>
                  </div>

                  {isConfirmed && !isEditing && (
                    <div className="booking-item-actions">
                      {prop && (
                        <button
                          type="button"
                          onClick={() => startEditing(booking)}
                          className="btn btn-outline btn-sm"
                        >
                          Update Dates
                        </button>
                      )}

                      {confirmCancelId === booking._id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleCancelBooking(booking._id)}
                            className="btn btn-danger btn-sm"
                            disabled={cancelling}
                          >
                            {cancelling ? 'Cancelling...' : 'Confirm Cancel'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="btn btn-outline btn-sm"
                            disabled={cancelling}
                          >
                            Keep Booking
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            stopEditing();
                            setConfirmCancelId(booking._id);
                          }}
                          className="btn btn-danger-outline btn-sm"
                        >
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  )}

                  {isEditing && (
                    <form
                      onSubmit={(e) => handleSaveDates(e, booking._id)}
                      className="inline-edit-form"
                    >
                      {editError && (
                        <div className="alert alert-error">{editError}</div>
                      )}

                      <div className="date-inputs">
                        <div className="form-group">
                          <label htmlFor={`edit-in-${booking._id}`}>
                            New Check-in
                          </label>
                          <input
                            id={`edit-in-${booking._id}`}
                            type="date"
                            min={today}
                            value={editCheckIn}
                            onChange={(e) => setEditCheckIn(e.target.value)}
                            required
                          />
                        </div>

                        <div className="form-group">
                          <label htmlFor={`edit-out-${booking._id}`}>
                            New Check-out
                          </label>
                          <input
                            id={`edit-out-${booking._id}`}
                            type="date"
                            min={editCheckIn || today}
                            value={editCheckOut}
                            onChange={(e) => setEditCheckOut(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div className="booking-item-actions">
                        <button
                          type="submit"
                          className="btn btn-primary btn-sm"
                          disabled={saving}
                        >
                          {saving ? 'Saving...' : 'Save Dates'}
                        </button>
                        <button
                          type="button"
                          onClick={stopEditing}
                          className="btn btn-outline btn-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
