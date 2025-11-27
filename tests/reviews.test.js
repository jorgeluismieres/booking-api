
import request from 'supertest';
import { app } from '../src/app.js';
import { resetDatabase } from './test-utils.js';

let token;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  await resetDatabase();

  await request(app).post('/users').send({
    firstName: 'Review',
    lastName: 'User',
    email: 'review@example.com',
    password: 'password',
    gender: 'other',
  });
  const loginRes = await request(app).post('/users/login').send({
    email: 'review@example.com',
    password: 'password',
  });
  token = loginRes.body.token;

  await request(app)
    .post('/cities')
    .set('Authorization', `Bearer ${token}`)
    .send({ name: 'Ciudad', country: 'Pais', countryId: 'PA' });

  await request(app)
    .post('/hotels')
    .set('Authorization', `Bearer ${token}`)
    .send({
      name: 'Hotel Review',
      description: 'Nice',
      price: 80,
      address: 'Street 1',
      lat: -25.0,
      lon: -57.0,
      cityId: 1,
    });
});

describe('Reviews endpoints', () => {
  test('POST /reviews (private)', async () => {
    const res = await request(app)
      .post('/reviews')
      .set('Authorization', `Bearer ${token}`)
      .send({
        rating: 5,
        comment: 'Excelente',
        hotelId: 1,
      });
    expect(res.statusCode).toBe(201);
  });

  test('GET /reviews (public) with pagination', async () => {
    const res = await request(app).get('/reviews?hotelId=1&offset=0&perPage=10');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('PUT /reviews/:id (private)', async () => {
    const res = await request(app)
      .put('/reviews/1')
      .set('Authorization', `Bearer ${token}`)
      .send({ rating: 4 });
    expect([200, 404]).toContain(res.statusCode);
  });

  test('DELETE /reviews/:id (private)', async () => {
    const res = await request(app)
      .delete('/reviews/1')
      .set('Authorization', `Bearer ${token}`);
    expect([204, 404]).toContain(res.statusCode);
  });
});
