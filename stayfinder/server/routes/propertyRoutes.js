const express = require('express');
const {
  createProperty,
  getAllProperties,
  getMyProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
} = require('../controllers/propertyController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// Public routes
router.get('/', getAllProperties);

// Host-only route (placed BEFORE /:id so Express matches it properly)
router.get('/my-properties', protect, authorizeRoles('host'), getMyProperties);

// Single property (public)
router.get('/:id', getPropertyById);

// Host-only CRUD routes
router.post('/', protect, authorizeRoles('host'), createProperty);
router.put('/:id', protect, authorizeRoles('host'), updateProperty);
router.delete('/:id', protect, authorizeRoles('host'), deleteProperty);

module.exports = router;
