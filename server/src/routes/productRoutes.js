const express = require('express');
const productController = require('../controllers/productController');
const { protect, restrictTo } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createProductSchema } = require('../validations/productValidation');

const router = express.Router();

// Public routes
router.get('/', productController.getAllProducts);
router.get('/product-stats', productController.getProductStats); // Declared BEFORE /:id
router.get('/:id', productController.getProduct);

// Admin-only CRUD operations
router.use(protect, restrictTo('admin'));

router.post('/', validate(createProductSchema), productController.createProduct);
router.route('/:id')
  .patch(productController.updateProduct)
  .delete(productController.deleteProduct);

module.exports = router;
