const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const Product = require('../src/models/Product');
const dbHandler = require('./dbHandler');
const { createTestUser, createTestAdmin } = require('./helpers/authHelper');

beforeAll(async () => {
  await dbHandler.connect();
});

afterEach(async () => {
  await dbHandler.clearDatabase();
});

afterAll(async () => {
  await dbHandler.closeDatabase();
});

describe('Product Catalog Endpoints (/api/products)', () => {
  beforeEach(async () => {
    await Product.insertMany([
      {
        name: 'Wireless Mechanical Keyboard',
        description: 'Tactile switches with Bluetooth connectivity',
        price: 120,
        category: 'electronics',
        stock: 10,
      },
      {
        name: 'Studio Headphones',
        description: 'Noise cancelling over-ear audio monitor',
        price: 250,
        category: 'audio',
        stock: 5,
      },
      {
        name: 'USB-C Hub',
        description: '7-in-1 adapter for modern laptops',
        price: 45,
        category: 'electronics',
        stock: 20,
      },
    ]);
  });

  describe('GET /api/products (Filtering & Pagination Boundaries)', () => {
    it('filters products by category', async () => {
      const res = await request(app).get('/api/products?category=electronics');

      expect(res.statusCode).toBe(200);
      expect(res.body.data.products).toHaveLength(2);
      res.body.data.products.forEach((p) => {
        expect(p.category).toBe('electronics');
      });
    });

    it('enforces pagination limits and returns accurate metadata', async () => {
      const res = await request(app).get('/api/products?page=1&limit=2');

      expect(res.statusCode).toBe(200);
      expect(res.body.data.products).toHaveLength(2);
      expect(res.body.pagination.totalResults).toBe(3);
      expect(res.body.pagination.totalPages).toBe(2);
    });

    it('returns empty array when requesting a page beyond totalPages', async () => {
      const res = await request(app).get('/api/products?page=99&limit=10');

      expect(res.statusCode).toBe(200);
      expect(res.body.data.products).toHaveLength(0);
    });
  });

  describe('GET /api/products/:id (Error Boundaries)', () => {
    it('returns 404 for a valid ObjectId that does not exist', async () => {
      const nonExistentId = new mongoose.Types.ObjectId();
      const res = await request(app).get(`/api/products/${nonExistentId}`);

      expect(res.statusCode).toBe(404);
    });
  });

  describe('POST /api/products (Auth & RBAC Guards)', () => {
    const validProduct = {
      name: '4K Monitor',
      description: 'IPS display 60Hz professional monitor',
      price: 399,
      category: 'electronics',
      stock: 15,
    };

    it('rejects unauthenticated requests with 401', async () => {
      const res = await request(app).post('/api/products').send(validProduct);
      expect(res.statusCode).toBe(401);
    });

    it('rejects non-admin customer tokens with 403', async () => {
      const { token } = await createTestUser();
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .send(validProduct);

      expect(res.statusCode).toBe(403);
    });

    it('allows admin token to create a product', async () => {
      const { token } = await createTestAdmin();
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .send(validProduct);

      expect(res.statusCode).toBe(201);
      expect(res.body.data.product.name).toBe('4K Monitor');
    });
  });
});
