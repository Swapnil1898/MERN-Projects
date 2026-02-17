const mongoose = require('mongoose');

/**
 * Product Schema
 * Defines the structure for products in the database
 * Includes validation and default values
 */
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a product name'],
      trim: true,
      maxlength: [100, 'Product name cannot exceed 100 characters']
    },
    description: {
      type: String,
      required: [true, 'Please provide a product description'],
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    price: {
      type: Number,
      required: [true, 'Please provide a product price'],
      min: [0, 'Price cannot be negative'],
      default: 0
    },
    category: {
      type: String,
      required: [true, 'Please provide a product category'],
      enum: {
        values: ['Electronics', 'Clothing', 'Books', 'Home & Kitchen', 'Sports', 'Toys', 'Beauty', 'Furniture', 'Other'],
        message: 'Please select a valid category'
      }
    },
    stock: {
      type: Number,
      required: [true, 'Please provide stock quantity'],
      min: [0, 'Stock cannot be negative'],
      default: 0
    },
    images: {
      type: [String], // Array of image file paths
      validate: {
        validator: function(v) {
          return v.length <= 5; // Maximum 5 images
        },
        message: 'Cannot upload more than 5 images'
      }
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin', // Reference to Admin model
      required: true
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true // Automatically adds createdAt and updatedAt fields
  }
);

/**
 * Index for faster search queries
 * Creates text index on name and description fields
 */
productSchema.index({ name: 'text', description: 'text' });

/**
 * Virtual field: Calculate if product is in stock
 */
productSchema.virtual('inStock').get(function () {
  return this.stock > 0;
});

/**
 * Instance Method: Format product for API response
 */
productSchema.methods.toJSON = function () {
  const product = this.toObject({ virtuals: true });
  
  // Format image URLs for frontend
  if (product.images && product.images.length > 0) {
    product.images = product.images.map(img => {
      // If image path doesn't include full URL, prepend server URL
      if (!img.startsWith('http')) {
        return `/uploads/${img.split('/').pop()}`;
      }
      return img;
    });
  }
  
  return product;
};

/**
 * Static Method: Search products
 * @param {string} query - Search query
 * @returns {Array} - Array of matching products
 */
productSchema.statics.searchProducts = async function (query) {
  return await this.find({
    $text: { $search: query },
    isActive: true
  })
    .populate('createdBy', 'name email')
    .sort({ score: { $meta: 'textScore' } });
};

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
