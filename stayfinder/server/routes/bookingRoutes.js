const express = require('express');
const {
  createBooking,
  getMyBookings,
  getHostBookings,
  getPropertyBookedDates,
  updateBookingDates,
  cancelBooking,
} = require('../controllers/bookingController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// Specific routes BEFORE /:id routes
router.get('/my-bookings', protect, getMyBookings);
router.get('/host-bookings', protect, authorizeRoles('host'), getHostBookings);
router.get('/property/:propertyId', getPropertyBookedDates);

// Create, update dates, cancel
router.post('/', protect, createBooking);
router.put('/:id', protect, updateBookingDates);
router.patch('/:id/cancel', protect, cancelBooking);

module.exports = router;
