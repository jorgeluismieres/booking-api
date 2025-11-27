
import request from 'supertest';
import { app } from '../src/app.js';
import { resetDatabase } from './test-utils.js';

let token;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  await resetDatabase();

  await request(app).post('/users').send({
    firstName: 'Booking',
    lastName: 'User',
    email: 'booking@example.com',
    password: 'password',
    gender: 'other',
  });
  const loginRes = await request(app).post('/users/login').send({
    email: 'booking@example.com',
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
      name: 'Hotel Booking',
      description: 'Nice',
      price: 80,
      address: 'Street 1',
      lat: -25.0,
      lon: -57.0,
      cityId: 1,
    });
});

describe('Bookings endpoints', () => {
  test('POST /bookings (private)', async () => {
    const res = await request(app)
      .post('/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        checkIn: '2025-01-01',
        checkOut: '2025-01-05',
        hotelId: 1,
      });
    expect(res.statusCode).toBe(201);
  });

  test('GET /bookings (private)', async () => {
    const res = await request(app)
      .get('/bookings')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('PUT /bookings/:id (private)', async () => {
    const res = await request(app)
      .put('/bookings/1')
      .set('Authorization', `Bearer ${token}`)
      .send({ checkOut: '2025-01-06' });
    expect([200, 404]).toContain(res.statusCode);
  });

  test('DELETE /bookings/:id (private)', async () => {
    const res = await request(app)
      .delete('/bookings/1')
      .set('Authorization', `Bearer ${token}`);
    expect([204, 404]).toContain(res.statusCode);
  });
});
