
import request from 'supertest';
import { app } from '../src/app.js';
import { resetDatabase } from './test-utils.js';

let token;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  await resetDatabase();

  await request(app).post('/users').send({
    firstName: 'Image',
    lastName: 'User',
    email: 'image@example.com',
    password: 'password',
    gender: 'other',
  });
  const loginRes = await request(app).post('/users/login').send({
    email: 'image@example.com',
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
      name: 'Hotel Image',
      description: 'Nice',
      price: 80,
      address: 'Street 1',
      lat: -25.0,
      lon: -57.0,
      cityId: 1,
    });
});

describe('Images endpoints (opcionales)', () => {
  test('POST /images (private)', async () => {
    const res = await request(app)
      .post('/images')
      .set('Authorization', `Bearer ${token}`)
      .send({
        url: 'https://example.com/image.jpg',
        hotelId: 1,
      });
    expect(res.statusCode).toBe(201);
  });

  test('GET /images (private)', async () => {
    const res = await request(app)
      .get('/images')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('DELETE /images/:id (private)', async () => {
    const res = await request(app)
      .delete('/images/1')
      .set('Authorization', `Bearer ${token}`);
    expect([204, 404]).toContain(res.statusCode);
  });
});
