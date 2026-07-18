const request = require('supertest');
const app = require('../app');

async function registerUser(overrides = {}) {
  const payload = {
    name: 'Owner User',
    email: 'owner@example.com',
    password: 'Password@123',
    city: 'Delhi',
    state: 'Delhi',
    ...overrides,
  };
  const res = await request(app).post('/api/auth/register').send(payload);
  return { token: res.body.token, user: res.body.user };
}

const listingPayload = {
  title: 'Levi\'s 511 Slim Fit Jeans',
  clothingType: 'Bottomwear',
  category: 'Men',
  brand: 'Levi\'s',
  size: 'M',
  condition: 'Gently Used',
  description: 'Barely worn.',
};

describe('Listings API', () => {
  test('rejects listing creation without auth', async () => {
    const res = await request(app).post('/api/listings').send(listingPayload);
    expect(res.status).toBe(401);
  });

  test('creates a listing with an auto-calculated swap score', async () => {
    const { token } = await registerUser();
    const res = await request(app)
      .post('/api/listings')
      .set('Authorization', `Bearer ${token}`)
      .send(listingPayload);

    expect(res.status).toBe(201);
    expect(res.body.listing.title).toBe(listingPayload.title);
    expect(typeof res.body.listing.estimatedSwapValue).toBe('number');
    expect(res.body.listing.estimatedSwapValue).toBeGreaterThan(0);
  });

  test('rejects listing creation with missing required fields', async () => {
    const { token } = await registerUser();
    const res = await request(app)
      .post('/api/listings')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Incomplete Item' });
    expect(res.status).toBe(400);
  });

  test('lists only available, non-removed listings on the public browse endpoint', async () => {
    const { token } = await registerUser();
    await request(app).post('/api/listings').set('Authorization', `Bearer ${token}`).send(listingPayload);

    const res = await request(app).get('/api/listings');
    expect(res.status).toBe(200);
    expect(res.body.listings.length).toBe(1);
    expect(res.body.listings[0].availabilityStatus).toBe('Available');
  });

  test('filters listings by category and size', async () => {
    const { token } = await registerUser();
    await request(app).post('/api/listings').set('Authorization', `Bearer ${token}`).send(listingPayload);

    const matching = await request(app).get('/api/listings').query({ category: 'Men', size: 'M' });
    expect(matching.body.listings.length).toBe(1);

    const nonMatching = await request(app).get('/api/listings').query({ category: 'Women' });
    expect(nonMatching.body.listings.length).toBe(0);
  });

  test('prevents a user from editing another user\'s listing', async () => {
    const owner = await registerUser({ email: 'owner2@example.com' });
    const createRes = await request(app)
      .post('/api/listings')
      .set('Authorization', `Bearer ${owner.token}`)
      .send(listingPayload);
    const listingId = createRes.body.listing._id;

    const other = await registerUser({ email: 'intruder@example.com', name: 'Intruder' });
    const editRes = await request(app)
      .put(`/api/listings/${listingId}`)
      .set('Authorization', `Bearer ${other.token}`)
      .send({ title: 'Hacked title' });

    expect(editRes.status).toBe(403);
  });
});
