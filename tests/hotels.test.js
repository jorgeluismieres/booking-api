
import request from 'supertest';
import { app } from '../src/app.js';
import { resetDatabase } from './test-utils.js';

let token;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  await resetDatabase();

  await request(app).post('/users').send({
    firstName: 'Hotel',
    lastName: 'Admin',
    email: 'hotel@example.com',
    password: 'password',
    gender: 'other',
  });
  const loginRes = await request(app).post('/users/login').send({
    email: 'hotel@example.com',
    password: 'password',
  });
  token = loginRes.body.token;

  await request(app)
    .post('/cities')
    .set('Authorization', `Bearer ${token}`)
    .send({ name: 'Ciudad', country: 'Pais', countryId: 'PA' });
});

describe('Hotels endpoints', () => {
  test('POST /hotels (private)', async () => {
    const res = await request(app)
      .post('/hotels')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Hotel Test',
        description: 'Nice hotel',
        price: 100,
        address: 'Street 123',
        lat: -25.0,
        lon: -57.5,
        cityId: 1,
      });
    expect(res.statusCode).toBe(201);
  });

  test('GET /hotels (public) with filters', async () => {
    const res = await request(app).get('/hotels?cityId=1&name=Hotel');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    if (res.body[0]) {
      expect(res.body[0]).toHaveProperty('average');
    }
  });

  test('GET /hotels/:id (public)', async () => {
    const res = await request(app).get('/hotels/1');
    expect([200, 404]).toContain(res.statusCode);
  });

  test('PUT /hotels/:id (private)', async () => {
    const res = await request(app)
      .put('/hotels/1')
      .set('Authorization', `Bearer ${token}`)
      .send({ price: 120 });
    expect([200, 404]).toContain(res.statusCode);
  });

  test('DELETE /hotels/:id (private)', async () => {
    const res = await request(app)
      .delete('/hotels/1')
      .set('Authorization', `Bearer ${token}`);
    expect([204, 404]).toContain(res.statusCode);
  });
});
