
import request from 'supertest';
import { app } from '../src/app.js';
import { resetDatabase } from './test-utils.js';

let token;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  await resetDatabase();
  const res = await request(app).post('/users').send({
    firstName: 'Test',
    lastName: 'User',
    email: 'test@example.com',
    password: 'password',
    gender: 'other',
  });
  expect(res.statusCode).toBe(201);

  const loginRes = await request(app).post('/users/login').send({
    email: 'test@example.com',
    password: 'password',
  });
  token = loginRes.body.token;
});

describe('Users endpoints', () => {
  test('GET /users (private)', async () => {
    const res = await request(app)
      .get('/users')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('PUT /users/:id (private)', async () => {
    const res = await request(app)
      .put('/users/1')
      .set('Authorization', `Bearer ${token}`)
      .send({ firstName: 'Updated' });
    expect(res.statusCode).toBe(200);
    expect(res.body.firstName).toBe('Updated');
  });

  test('DELETE /users/:id (private)', async () => {
    const res = await request(app)
      .delete('/users/1')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(204);
  });

  test('POST /users/login (public) invalid credentials', async () => {
    const res = await request(app).post('/users/login').send({
      email: 'wrong@example.com',
      password: 'password',
    });
    expect(res.statusCode).toBe(401);
  });
});
