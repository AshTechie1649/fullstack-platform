const Order = require('../models/Order');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');

exports.createOrder = async ({ userId, items, shippingAddress }) => {
  const decrementedItems = [];
  const orderItems = [];
  let subtotalCents = 0;

  try {
    for (const item of items) {
      // Atomic conditional stock decrement prevents concurrent overselling
      const product = await Product.findOneAndUpdate(
        { _id: item.productId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!product) {
        const existing = await Product.findById(item.productId);
        if (!existing) {
          throw new AppError(`Product not found: ${item.productId}`, 404);
        }
        throw new AppError(
          `Insufficient stock for "${existing.name}". Only ${existing.stock} available.`,
          400
        );
      }

      decrementedItems.push({ productId: product._id, quantity: item.quantity });

      const itemPriceCents = Math.round(product.price * 100);
      subtotalCents += itemPriceCents * item.quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      });
    }

    // Integer-cent calculation matching storefront rules (8% tax, free shipping >= $150)
    const taxCents = Math.round(subtotalCents * 0.08);
    const shippingCents = subtotalCents >= 15000 ? 0 : 1200;
    const totalAmount = Number(((subtotalCents + taxCents + shippingCents) / 100).toFixed(2));

    const order = await Order.create({
      user: userId,
      items: orderItems,
      totalAmount,
      shippingAddress,
      status: 'processing',
      isPaid: true,
      paidAt: new Date(),
    });

    return order;
  } catch (error) {
    // Compensating rollback if a subsequent item failed stock verification
    for (const rolledBack of decrementedItems) {
      await Product.findByIdAndUpdate(rolledBack.productId, {
        $inc: { stock: rolledBack.quantity },
      });
    }
    throw error;
  }
};

exports.getMyOrders = async (userId) => {
  return await Order.find({ user: userId }).sort('-createdAt');
};
