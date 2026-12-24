const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const dbHandler = require('./dbHandler');

beforeAll(async () => {
  await dbHandler.connect();
});

afterEach(async () => {
  await dbHandler.clearDatabase();
});

afterAll(async () => {
  await dbHandler.closeDatabase();
});

describe('POST /api/auth/register', () => {
  const validUser = {
    name: 'Test Engineer',
    email: 'engineer@platform.dev',
    password: 'Password123!',
  };

  it('should register a new user, return 201, accessToken, and HttpOnly refresh cookie', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(validUser);

    expect(res.statusCode).toBe(201);
    expect(res.body.status).toBe('success');
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.data.user.email).toBe(validUser.email);
    expect(res.body.data.user.password).toBeUndefined();

    // Verify Set-Cookie header security flags
    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    const refreshCookie = cookies.find((c) => c.startsWith('refreshToken='));
    expect(refreshCookie).toBeDefined();
    expect(refreshCookie).toMatch(/HttpOnly/i);
    expect(refreshCookie).toMatch(/SameSite=Strict/i);
  });

  it('should hash the password with bcrypt in the database (never plaintext)', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const savedUser = await User.findOne({ email: validUser.email }).select('+password');
    expect(savedUser).not.toBeNull();
    expect(savedUser.password).not.toBe(validUser.password);
    expect(savedUser.password).toMatch(/^\$2[ab]\$/);
  });

  it('should reject duplicate email registration with 409 or 400', async () => {
    await request(app).post('/api/auth/register').send(validUser);
    const duplicateRes = await request(app).post('/api/auth/register').send(validUser);

    expect([400, 409]).toContain(duplicateRes.statusCode);
    expect(duplicateRes.body.status).not.toBe('success');
  });

  it('should reject invalid payloads via Zod validation (400 Bad Request)', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'A',
        email: 'not-an-email',
        password: 'short',
      });

    expect(res.statusCode).toBe(400);
    const userCount = await User.countDocuments();
    expect(userCount).toBe(0);
  });
});
