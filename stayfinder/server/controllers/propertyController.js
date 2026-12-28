const mongoose = require('mongoose');
const Property = require('../models/Property');

// Helper: safely escape special characters for regex city search
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Helper: normalize amenities into a clean array of strings
function normalizeAmenities(amenities) {
  if (Array.isArray(amenities)) {
    return amenities.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof amenities === 'string') {
    return amenities
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

// Helper: validate MongoDB ObjectId before querying
function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// @desc    Create a new property
// @route   POST /api/properties
// @access  Private (host only)
async function createProperty(req, res, next) {
  try {
    const {
      title,
      description,
      city,
      address,
      pricePerNight,
      propertyType,
      bedrooms,
      bathrooms,
      amenities,
      image,
    } = req.body;

    if (
      !title ||
      !description ||
      !city ||
      !address ||
      pricePerNight === undefined ||
      !propertyType ||
      !image
    ) {
      return res.status(400).json({
        message: 'Please fill in all required property fields.',
      });
    }

    if (Number(pricePerNight) < 0) {
      return res.status(400).json({
        message: 'Price per night cannot be negative.',
      });
    }

    const property = await Property.create({
      title: title.trim(),
      description: description.trim(),
      city: city.trim(),
      address: address.trim(),
      pricePerNight: Number(pricePerNight),
      propertyType,
      bedrooms: bedrooms !== undefined ? Number(bedrooms) : 1,
      bathrooms: bathrooms !== undefined ? Number(bathrooms) : 1,
      amenities: normalizeAmenities(amenities),
      image: image.trim(),
      host: req.user._id, // Always take host ID from the logged-in JWT user
    });

    const populatedProperty = await property.populate(
      'host',
      'name email profileImage'
    );

    return res.status(201).json({
      message: 'Property created successfully.',
      property: populatedProperty,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
}

// @desc    Get all properties (with optional city, type, and price filters)
// @route   GET /api/properties
// @access  Public
async function getAllProperties(req, res, next) {
  try {
    const { city, propertyType, minPrice, maxPrice } = req.query;
    const filter = {};

    if (city && city.trim()) {
      filter.city = { $regex: escapeRegex(city.trim()), $options: 'i' };
    }

    if (propertyType && propertyType.trim() && propertyType !== 'All') {
      filter.propertyType = propertyType.trim();
    }

    if (minPrice !== undefined && minPrice !== '') {
      const parsedMin = Number(minPrice);
      if (Number.isNaN(parsedMin) || parsedMin < 0) {
        return res.status(400).json({ message: 'Invalid minPrice value.' });
      }
      filter.pricePerNight = {
        ...filter.pricePerNight,
        $gte: parsedMin,
      };
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      const parsedMax = Number(maxPrice);
      if (Number.isNaN(parsedMax) || parsedMax < 0) {
        return res.status(400).json({ message: 'Invalid maxPrice value.' });
      }
      filter.pricePerNight = {
        ...filter.pricePerNight,
        $lte: parsedMax,
      };
    }

    const properties = await Property.find(filter)
      .populate('host', 'name email profileImage')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: properties.length,
      properties,
    });
  } catch (error) {
    next(error);
  }
}

// @desc    Get properties owned by the logged-in host
// @route   GET /api/properties/my-properties
// @access  Private (host only)
async function getMyProperties(req, res, next) {
  try {
    const properties = await Property.find({ host: req.user._id }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      count: properties.length,
      properties,
    });
  } catch (error) {
    next(error);
  }
}

// @desc    Get a single property by ID
// @route   GET /api/properties/:id
// @access  Public
async function getPropertyById(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Invalid property ID.' });
    }

    const property = await Property.findById(id).populate(
      'host',
      'name email profileImage'
    );

    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    return res.status(200).json({ property });
  } catch (error) {
    next(error);
  }
}

// @desc    Update a property (only owner host allowed)
// @route   PUT /api/properties/:id
// @access  Private (host only)
async function updateProperty(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Invalid property ID.' });
    }

    const property = await Property.findById(id);
    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    // Rule: Hosts cannot modify other hosts' properties
    if (property.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'You are not allowed to edit another host’s property.',
      });
    }

    const {
      title,
      description,
      city,
      address,
      pricePerNight,
      propertyType,
      bedrooms,
      bathrooms,
      amenities,
      image,
    } = req.body;

    if (title !== undefined) property.title = title.trim();
    if (description !== undefined) property.description = description.trim();
    if (city !== undefined) property.city = city.trim();
    if (address !== undefined) property.address = address.trim();
    if (pricePerNight !== undefined) {
      if (Number(pricePerNight) < 0) {
        return res.status(400).json({
          message: 'Price per night cannot be negative.',
        });
      }
      property.pricePerNight = Number(pricePerNight);
    }
    if (propertyType !== undefined) property.propertyType = propertyType;
    if (bedrooms !== undefined) property.bedrooms = Number(bedrooms);
    if (bathrooms !== undefined) property.bathrooms = Number(bathrooms);
    if (amenities !== undefined) {
      property.amenities = normalizeAmenities(amenities);
    }
    if (image !== undefined) property.image = image.trim();

    const updatedProperty = await property.save();
    await updatedProperty.populate('host', 'name email profileImage');

    return res.status(200).json({
      message: 'Property updated successfully.',
      property: updatedProperty,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
}

// @desc    Delete a property (only owner host allowed)
// @route   DELETE /api/properties/:id
// @access  Private (host only)
async function deleteProperty(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Invalid property ID.' });
    }

    const property = await Property.findById(id);
    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    // Rule: Hosts cannot delete other hosts' properties
    if (property.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'You are not allowed to delete another host’s property.',
      });
    }

    await property.deleteOne();

    return res.status(200).json({
      message: 'Property deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createProperty,
  getAllProperties,
  getMyProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
};
