const express = require('express');
const orderController = require('../controllers/orderController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createOrderSchema } = require('../validations/orderValidation');

const router = express.Router();

// All order routes require an authenticated session
router.use(protect);

router.post('/', validate(createOrderSchema), orderController.createOrder);
router.get('/my-orders', orderController.getMyOrders);

module.exports = router;
