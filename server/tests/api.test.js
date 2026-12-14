const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

process.env.JWT_SECRET = 'test_secret_key_for_automated_suite';
process.env.JWT_EXPIRES_IN = '1d';
process.env.USE_IN_MEMORY_DB = 'true';

const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const app = require('../app');

test.before(async () => {
  await connectDB();
});

test.after(async () => {
  await disconnectDB();
});

test.beforeEach(async () => {
  await User.deleteMany({});
});

test('GET /api/health returns connected status', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
  assert.equal(res.body.database, 'connected');
});

test('POST /api/auth/register validates fields and rejects invalid input', async () => {
  const res = await request(app).post('/api/auth/register').send({
    name: 'A',
    email: 'invalid-email',
    password: '123',
    confirmPassword: '456',
  });

  assert.equal(res.status, 400);
  assert.ok(res.body.errors.name);
  assert.ok(res.body.errors.email);
  assert.ok(res.body.errors.password);
  assert.ok(res.body.errors.confirmPassword);
});

test('POST /api/auth/register creates user, hashes password, and blocks duplicate email', async () => {
  const payload = {
    name: 'Aarav Mehta',
    email: 'aarav@example.com',
    password: 'password123',
    confirmPassword: 'password123',
  };

  const first = await request(app).post('/api/auth/register').send(payload);
  assert.equal(first.status, 201);
  assert.ok(first.body.token);
  assert.equal(first.body.user.name, 'Aarav Mehta');
  assert.equal(first.body.user.email, 'aarav@example.com');
  assert.equal(first.body.user.password, undefined);

  // Confirm password was hashed in database
  const dbUser = await User.findOne({ email: 'aarav@example.com' }).select('+password');
  assert.ok(dbUser.password.startsWith('$2'));
  assert.notEqual(dbUser.password, payload.password);

  // Duplicate email attempt (different casing)
  const duplicate = await request(app).post('/api/auth/register').send({
    ...payload,
    email: 'AARAV@example.com',
  });
  assert.equal(duplicate.status, 409);
  assert.match(duplicate.body.message, /already exists/i);
});

test('POST /api/auth/login authenticates valid user and rejects bad credentials', async () => {
  await request(app).post('/api/auth/register').send({
    name: 'Priya Nair',
    email: 'priya@example.com',
    password: 'securePassword1',
    confirmPassword: 'securePassword1',
  });

  const wrongPassword = await request(app).post('/api/auth/login').send({
    email: 'priya@example.com',
    password: 'wrongPassword',
  });
  assert.equal(wrongPassword.status, 401);

  const success = await request(app).post('/api/auth/login').send({
    email: 'priya@example.com',
    password: 'securePassword1',
  });
  assert.equal(success.status, 200);
  assert.ok(success.body.token);
  assert.equal(success.body.user.email, 'priya@example.com');
});

test('Protected /api/users/profile blocks unauthenticated users and supports get + update', async () => {
  // Unauthenticated GET
  const unauthGet = await request(app).get('/api/users/profile');
  assert.equal(unauthGet.status, 401);

  // Invalid token PUT
  const badTokenPut = await request(app)
    .put('/api/users/profile')
    .set('Authorization', 'Bearer invalid.jwt.token')
    .send({ name: 'Hacker', email: 'hacker@example.com' });
  assert.equal(badTokenPut.status, 401);

  // Register two users
  const userOne = await request(app).post('/api/auth/register').send({
    name: 'Elena Vance',
    email: 'elena@example.com',
    password: 'password123',
    confirmPassword: 'password123',
  });
  const userTwo = await request(app).post('/api/auth/register').send({
    name: 'Marcus Cole',
    email: 'marcus@example.com',
    password: 'password123',
    confirmPassword: 'password123',
  });

  const tokenOne = userOne.body.token;
  assert.ok(userTwo.body.token);

  // Authenticated GET
  const getRes = await request(app)
    .get('/api/users/profile')
    .set('Authorization', `Bearer ${tokenOne}`);
  assert.equal(getRes.status, 200);
  assert.equal(getRes.body.user.name, 'Elena Vance');

  // Updating email to userTwo's email is blocked
  const duplicateUpdate = await request(app)
    .put('/api/users/profile')
    .set('Authorization', `Bearer ${tokenOne}`)
    .send({
      name: 'Elena Vance',
      email: 'marcus@example.com',
    });
  assert.equal(duplicateUpdate.status, 409);

  // Valid profile update succeeds
  const updateRes = await request(app)
    .put('/api/users/profile')
    .set('Authorization', `Bearer ${tokenOne}`)
    .send({
      name: 'Elena Vance-Kerr',
      email: 'elena.vk@example.com',
      jobTitle: 'Staff Engineer',
      location: 'Bengaluru, IN',
      bio: 'Building reliable web platforms.',
    });

  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.user.name, 'Elena Vance-Kerr');
  assert.equal(updateRes.body.user.email, 'elena.vk@example.com');
  assert.equal(updateRes.body.user.jobTitle, 'Staff Engineer');
  assert.equal(updateRes.body.user.location, 'Bengaluru, IN');
  assert.equal(updateRes.body.user.bio, 'Building reliable web platforms.');
});

test('Unknown API route returns 404 JSON', async () => {
  const res = await request(app).get('/api/does-not-exist');
  assert.equal(res.status, 404);
  assert.match(res.body.message, /not found/i);
});
