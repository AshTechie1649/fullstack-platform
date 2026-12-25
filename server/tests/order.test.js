const request = require('supertest');
const app = require('../src/app');
const Product = require('../src/models/Product');
const dbHandler = require('./dbHandler');
const { createTestUser } = require('./helpers/authHelper');

beforeAll(async () => {
  await dbHandler.connect();
});

afterEach(async () => {
  await dbHandler.clearDatabase();
});

afterAll(async () => {
  await dbHandler.closeDatabase();
});

describe('Protected Order Endpoints (/api/orders)', () => {
  const shippingAddress = {
    street: '123 Main St',
    city: 'Hyderabad',
    postalCode: '500001',
    country: 'India',
  };

  it('rejects unauthenticated order creation with 401', async () => {
    const res = await request(app).post('/api/orders').send({
      items: [],
      shippingAddress,
    });
    expect(res.statusCode).toBe(401);
  });

  it('creates an order and decrements product stock in the database', async () => {
    const { token } = await createTestUser();
    const product = await Product.create({
      name: 'Gaming Mouse',
      description: 'Lightweight wireless gaming mouse',
      price: 80,
      category: 'electronics',
      stock: 10,
    });

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ productId: product._id.toString(), quantity: 3 }],
        shippingAddress,
      });

    expect(res.statusCode).toBe(201);

    const updatedProduct = await Product.findById(product._id);
    expect(updatedProduct.stock).toBe(7);
  });

  it('rejects order with 400 when stock is insufficient and leaves stock unchanged', async () => {
    const { token } = await createTestUser();
    const product = await Product.create({
      name: 'Limited Edition Keyboard',
      description: 'Custom mechanical keyboard board',
      price: 300,
      category: 'electronics',
      stock: 2,
    });

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ productId: product._id.toString(), quantity: 5 }],
        shippingAddress,
      });

    expect(res.statusCode).toBe(400);

    const unchangedProduct = await Product.findById(product._id);
    expect(unchangedProduct.stock).toBe(2);
  });
});
