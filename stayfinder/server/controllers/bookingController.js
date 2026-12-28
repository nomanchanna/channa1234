const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Property = require('../models/Property');

const MS_PER_DAY = 1000 * 60 * 60 * 24;

// Helper: validate MongoDB ObjectId
function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// Helper: validate check-in/check-out dates and calculate total nights
function validateAndCountNights(checkIn, checkOut) {
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);

  if (Number.isNaN(checkInDate.getTime()) || Number.isNaN(checkOutDate.getTime())) {
    return { error: 'Please provide valid check-in and check-out dates.' };
  }

  // Normalize to UTC midnight so time zones never cause off-by-one nights
  checkInDate.setUTCHours(0, 0, 0, 0);
  checkOutDate.setUTCHours(0, 0, 0, 0);

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  if (checkInDate < today) {
    return { error: 'Check-in date cannot be in the past.' };
  }

  if (checkOutDate <= checkInDate) {
    return { error: 'Check-out date must be after check-in date.' };
  }

  const totalNights = Math.round((checkOutDate - checkInDate) / MS_PER_DAY);
  if (totalNights < 1) {
    return { error: 'Booking must be for at least 1 night.' };
  }

  return { checkInDate, checkOutDate, totalNights };
}

// Helper: check if a confirmed booking already overlaps the requested dates
async function hasOverlappingBooking(
  propertyId,
  checkInDate,
  checkOutDate,
  excludeBookingId = null
) {
  const query = {
    property: propertyId,
    status: 'confirmed', // Cancelled bookings do NOT block dates
    checkIn: { $lt: checkOutDate },
    checkOut: { $gt: checkInDate },
  };

  // When updating an existing booking, ignore the booking itself
  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const conflict = await Booking.findOne(query);
  return Boolean(conflict);
}

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private (logged-in user)
async function createBooking(req, res, next) {
  try {
    if (req.user.role !== 'user') {
      return res.status(403).json({
        message:
          'Host accounts cannot book properties. Please log in as a guest account to make a booking.',
      });
    }

    const { propertyId, checkIn, checkOut } = req.body;

    if (!propertyId || !checkIn || !checkOut) {
      return res.status(400).json({
        message: 'Please provide propertyId, checkIn, and checkOut dates.',
      });
    }

    if (!isValidId(propertyId)) {
      return res.status(400).json({ message: 'Invalid property ID.' });
    }

    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    const { error, checkInDate, checkOutDate, totalNights } =
      validateAndCountNights(checkIn, checkOut);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const isUnavailable = await hasOverlappingBooking(
      property._id,
      checkInDate,
      checkOutDate
    );
    if (isUnavailable) {
      return res.status(409).json({
        message:
          'These dates are already booked. Please choose different dates.',
      });
    }

    // Rule: Calculate total price automatically on the server
    const totalPrice = totalNights * property.pricePerNight;

    const booking = await Booking.create({
      user: req.user._id,
      property: property._id,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      totalNights,
      totalPrice,
      status: 'confirmed',
    });

    await booking.populate('property', 'title city address pricePerNight image propertyType');
    await booking.populate('user', 'name email');

    return res.status(201).json({
      message: 'Booking confirmed successfully!',
      booking,
    });
  } catch (error) {
    next(error);
  }
}

// @desc    Get bookings made by the logged-in user
// @route   GET /api/bookings/my-bookings
// @access  Private
async function getMyBookings(req, res, next) {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('property', 'title city address pricePerNight image propertyType')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    next(error);
  }
}

// @desc    Get all bookings for properties owned by the logged-in host
// @route   GET /api/bookings/host-bookings
// @access  Private (host only)
async function getHostBookings(req, res, next) {
  try {
    const hostProperties = await Property.find({ host: req.user._id }).select('_id');
    const propertyIds = hostProperties.map((p) => p._id);

    const bookings = await Booking.find({ property: { $in: propertyIds } })
      .populate('property', 'title city pricePerNight image')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    next(error);
  }
}

// @desc    Get confirmed booked date ranges for a property (public, no guest info)
// @route   GET /api/bookings/property/:propertyId
// @access  Public
async function getPropertyBookedDates(req, res, next) {
  try {
    const { propertyId } = req.params;

    if (!isValidId(propertyId)) {
      return res.status(400).json({ message: 'Invalid property ID.' });
    }

    const bookings = await Booking.find({
      property: propertyId,
      status: 'confirmed',
    })
      .select('checkIn checkOut')
      .sort({ checkIn: 1 });

    return res.status(200).json({
      bookedDates: bookings,
    });
  } catch (error) {
    next(error);
  }
}

// @desc    Update booking dates (only booking owner allowed)
// @route   PUT /api/bookings/:id
// @access  Private
async function updateBookingDates(req, res, next) {
  try {
    const { id } = req.params;
    const { checkIn, checkOut } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Invalid booking ID.' });
    }

    if (!checkIn || !checkOut) {
      return res.status(400).json({
        message: 'Please provide both checkIn and checkOut dates.',
      });
    }

    const booking = await Booking.findById(id).populate('property');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    if (!booking.property) {
      return res.status(404).json({
        message: 'The property for this booking no longer exists.',
      });
    }

    // Rule: Users can modify only their own bookings
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'You can only update your own bookings.',
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        message: 'Cancelled bookings cannot be updated.',
      });
    }

    const { error, checkInDate, checkOutDate, totalNights } =
      validateAndCountNights(checkIn, checkOut);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const isUnavailable = await hasOverlappingBooking(
      booking.property._id,
      checkInDate,
      checkOutDate,
      booking._id
    );
    if (isUnavailable) {
      return res.status(409).json({
        message:
          'Selected dates overlap with another confirmed booking. Please choose different dates.',
      });
    }

    booking.checkIn = checkInDate;
    booking.checkOut = checkOutDate;
    booking.totalNights = totalNights;
    booking.totalPrice = totalNights * booking.property.pricePerNight;

    await booking.save();

    return res.status(200).json({
      message: 'Booking dates updated successfully.',
      booking,
    });
  } catch (error) {
    next(error);
  }
}

// @desc    Cancel a booking (only booking owner allowed)
// @route   PATCH /api/bookings/:id/cancel
// @access  Private
async function cancelBooking(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Invalid booking ID.' });
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    // Rule: Users can cancel only their own bookings
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'You can only cancel your own bookings.',
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        message: 'This booking is already cancelled.',
      });
    }

    booking.status = 'cancelled';
    await booking.save();

    await booking.populate(
      'property',
      'title city address pricePerNight image propertyType'
    );

    return res.status(200).json({
      message: 'Booking cancelled successfully.',
      booking,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createBooking,
  getMyBookings,
  getHostBookings,
  getPropertyBookedDates,
  updateBookingDates,
  cancelBooking,
};
