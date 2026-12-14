const { z } = require('zod');

const createOrderSchema = z.object({
  body: z.object({
    items: z
      .array(
        z.object({
          productId: z.string().min(1, 'Product ID is required'),
          quantity: z.number().int().min(1, 'Quantity must be at least 1'),
        })
      )
      .min(1, 'Order must contain at least one item'),
    shippingAddress: z.object({
      street: z.string().min(3, 'Street address is required'),
      city: z.string().min(2, 'City is required'),
      postalCode: z.string().min(3, 'Postal code is required'),
      country: z.string().min(2, 'Country is required'),
    }),
  }),
  params: z.object({}),
  query: z.object({}),
});

module.exports = {
  createOrderSchema,
};
