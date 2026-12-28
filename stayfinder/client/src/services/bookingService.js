import api from './api';

export async function createBooking(bookingData) {
  const response = await api.post('/bookings', bookingData);
  return response.data;
}

export async function getMyBookings() {
  const response = await api.get('/bookings/my-bookings');
  return response.data;
}

export async function getHostBookings() {
  const response = await api.get('/bookings/host-bookings');
  return response.data;
}

export async function getPropertyBookedDates(propertyId) {
  const response = await api.get(`/bookings/property/${propertyId}`);
  return response.data;
}

export async function updateBookingDates(id, dates) {
  const response = await api.put(`/bookings/${id}`, dates);
  return response.data;
}

export async function cancelBooking(id) {
  const response = await api.patch(`/bookings/${id}/cancel`);
  return response.data;
}
