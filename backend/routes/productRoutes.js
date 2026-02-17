const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  searchProducts,
  deleteProductImage
} = require('../controller/productController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

/**
 * Multer Configuration for Image Upload
 * Handles multiple image uploads with validation
 */

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // Upload directory
  },
  filename: function (req, file, cb) {
    // Create unique filename: timestamp-randomnumber-originalname
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

// File filter - only allow images
const fileFilter = (req, file, cb) => {
  // Allowed extensions
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'));
  }
};

// Initialize multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB max file size
  },
  fileFilter: fileFilter
});

/**
 * Product Routes
 * All routes for product CRUD operations
 */

// @route   GET /api/products/search/:query
// @desc    Search products
// @access  Public
// Note: This route must come before /:id route
router.get('/search/:query', searchProducts);

// @route   GET /api/products
// @desc    Get all products (with optional filters)
// @access  Public
router.get('/', getAllProducts);

// @route   GET /api/products/:id
// @desc    Get single product by ID
// @access  Public
router.get('/:id', getProductById);

// @route   POST /api/products
// @desc    Create a new product
// @access  Private (requires authentication)
router.post('/', protect, upload.array('images', 5), createProduct);

// @route   PUT /api/products/:id
// @desc    Update a product
// @access  Private (requires authentication)
router.put('/:id', protect, upload.array('images', 5), updateProduct);

// @route   DELETE /api/products/:id
// @desc    Delete a product
// @access  Private (requires authentication)
router.delete('/:id', protect, deleteProduct);

// @route   DELETE /api/products/:id/images/:imageName
// @desc    Delete a single image from product
// @access  Private (requires authentication)
router.delete('/:id/images/:imageName', protect, deleteProductImage);

module.exports = router;
