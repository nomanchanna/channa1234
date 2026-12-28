import { useState, type FormEvent } from 'react';
import {
  cancelReservation,
  listUserBookings,
  updateReservationDates,
} from '../data/store';
import type { PopulatedBooking, RouteState, SafeUser } from '../types';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=600&q=80';

function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

function toInputDate(dateString: string): string {
  return new Date(dateString).toISOString().split('T')[0];
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

interface MyBookingsPageProps {
  user: SafeUser | null;
  onNavigate: (next: RouteState) => void;
}

export default function MyBookingsPage({
  user,
  onNavigate,
}: MyBookingsPageProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editCheckIn, setEditCheckIn] = useState('');
  const [editCheckOut, setEditCheckOut] = useState('');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [version, setVersion] = useState(0);

  if (!user) {
    return (
      <div className="sf-container sf-page">
        <div className="sf-state-box">
          <h2>Please log in</h2>
          <p>Sign in to view, update, or cancel your bookings.</p>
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

  const bookings = listUserBookings(user._id);
  const today = getTodayString();

  function startEdit(booking: PopulatedBooking) {
    setConfirmCancelId(null);
    setEditingId(booking._id);
    setEditCheckIn(toInputDate(booking.checkIn));
    setEditCheckOut(toInputDate(booking.checkOut));
    setError('');
    setSuccess('');
  }

  function handleSaveDates(e: FormEvent, bookingId: string) {
    e.preventDefault();
    if (!user) return;
    setError('');
    setSuccess('');
    try {
      updateReservationDates(user, bookingId, editCheckIn, editCheckOut);
      setEditingId(null);
      setSuccess('Booking dates updated successfully!');
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update dates.');
    }
  }

  function handleCancel(bookingId: string) {
    if (!user) return;
    setError('');
    setSuccess('');
    try {
      cancelReservation(user, bookingId);
      setConfirmCancelId(null);
      setSuccess('Booking cancelled. Those dates are now open for others.');
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not cancel booking.');
    }
  }

  return (
    <div className="sf-container sf-page" data-version={version}>
      <div className="sf-hero">
        <h1>My Bookings</h1>
        <p>View your reservations, update dates, or cancel a stay.</p>
      </div>

      {error && <div className="sf-alert sf-alert-error">{error}</div>}
      {success && <div className="sf-alert sf-alert-success">{success}</div>}

      {bookings.length === 0 ? (
        <div className="sf-state-box">
          <h2>No bookings yet</h2>
          <p>When you reserve a stay, it will appear here.</p>
          <button
            type="button"
            className="sf-btn sf-btn-primary sf-btn-sm"
            onClick={() => onNavigate({ page: 'home' })}
          >
            Explore stays
          </button>
        </div>
      ) : (
        <div className="sf-list">
          {bookings.map((booking) => {
            const prop = booking.property;
            const isEditing = editingId === booking._id;
            const isConfirmed = booking.status === 'confirmed';

            return (
              <article key={booking._id} className="sf-item-card">
                <div className="sf-item-img-wrap">
                  <img
                    src={prop?.image || FALLBACK_IMAGE}
                    alt={prop?.title || 'Property'}
                    className="sf-item-img"
                  />
                </div>

                <div className="sf-item-content">
                  <div className="sf-item-header">
                    <div>
                      <h3>
                        {prop ? (
                          <button
                            type="button"
                            className="sf-link-btn"
                            onClick={() =>
                              onNavigate({
                                page: 'property',
                                propertyId: prop._id,
                              })
                            }
                          >
                            {prop.title}
                          </button>
                        ) : (
                          'Property no longer available'
                        )}
                      </h3>
                      {prop && (
                        <p className="sf-muted">
                          {prop.address}, {prop.city}
                        </p>
                      )}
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
                      <strong>Duration:</strong> {booking.totalNights}{' '}
                      {booking.totalNights === 1 ? 'night' : 'nights'}
                    </span>
                    <span>
                      <strong>Total:</strong> ${booking.totalPrice}
                    </span>
                  </div>

                  {isConfirmed && !isEditing && (
                    <div className="sf-actions">
                      {prop && (
                        <button
                          type="button"
                          className="sf-btn sf-btn-outline sf-btn-sm"
                          onClick={() => startEdit(booking)}
                        >
                          Update Dates
                        </button>
                      )}

                      {confirmCancelId === booking._id ? (
                        <>
                          <button
                            type="button"
                            className="sf-btn sf-btn-danger sf-btn-sm"
                            onClick={() => handleCancel(booking._id)}
                          >
                            Confirm Cancel
                          </button>
                          <button
                            type="button"
                            className="sf-btn sf-btn-outline sf-btn-sm"
                            onClick={() => setConfirmCancelId(null)}
                          >
                            Keep Booking
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="sf-btn sf-btn-danger-outline sf-btn-sm"
                          onClick={() => {
                            setEditingId(null);
                            setConfirmCancelId(booking._id);
                          }}
                        >
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  )}

                  {isEditing && (
                    <form
                      onSubmit={(e) => handleSaveDates(e, booking._id)}
                      className="sf-inline-form"
                    >
                      <div className="sf-date-grid">
                        <div className="sf-field">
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
                        <div className="sf-field">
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
                      <div className="sf-actions">
                        <button
                          type="submit"
                          className="sf-btn sf-btn-primary sf-btn-sm"
                        >
                          Save Dates
                        </button>
                        <button
                          type="button"
                          className="sf-btn sf-btn-outline sf-btn-sm"
                          onClick={() => setEditingId(null)}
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
