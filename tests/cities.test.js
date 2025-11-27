
import request from 'supertest';
import { app } from '../src/app.js';
import { resetDatabase } from './test-utils.js';

let token;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  await resetDatabase();

  await request(app).post('/users').send({
    firstName: 'City',
    lastName: 'Admin',
    email: 'city@example.com',
    password: 'password',
    gender: 'other',
  });

  const loginRes = await request(app).post('/users/login').send({
    email: 'city@example.com',
    password: 'password',
  });
  token = loginRes.body.token;
});

describe('Cities endpoints', () => {
  test('GET /cities (public)', async () => {
    const res = await request(app).get('/cities');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('POST /cities (private)', async () => {
    const res = await request(app)
      .post('/cities')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Asuncion', country: 'Paraguay', countryId: 'PY' });
    expect(res.statusCode).toBe(201);
  });

  test('PUT /cities/:id (private)', async () => {
    const res = await request(app)
      .put('/cities/1')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Asunción' });
    expect([200, 404]).toContain(res.statusCode);
  });

  test('DELETE /cities/:id (private)', async () => {
    const res = await request(app)
      .delete('/cities/1')
      .set('Authorization', `Bearer ${token}`);
    expect([204, 404]).toContain(res.statusCode);
  });
});
