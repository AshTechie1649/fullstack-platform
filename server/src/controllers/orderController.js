const orderService = require('../services/orderService');
const catchAsync = require('../utils/catchAsync');

exports.createOrder = catchAsync(async (req, res) => {
  const { items, shippingAddress } = req.body;
  const order = await orderService.createOrder({
    userId: req.user.id,
    items,
    shippingAddress,
  });

  res.status(201).json({
    status: 'success',
    data: { order },
  });
});

exports.getMyOrders = catchAsync(async (req, res) => {
  const orders = await orderService.getMyOrders(req.user.id);

  res.status(200).json({
    status: 'success',
    results: orders.length,
    data: { orders },
  });
});
