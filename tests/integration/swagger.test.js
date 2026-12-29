jest.mock('../../src/config/prisma', () => ({
  $queryRaw: jest.fn()
}));

const request = require('supertest');
const app = require('../../src/app');

describe('Integration: Root & Swagger Docs', () => {
  test('GET / mengembalikan info API beserta link /api-docs', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.docs).toBe('/api-docs');
  });

  test('GET /api-docs.json mengembalikan spesifikasi OpenAPI 3.0 lengkap', async () => {
    const res = await request(app).get('/api-docs.json');
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe('3.0.3');
    expect(res.body.paths).toHaveProperty('/api/auth/login');
    expect(res.body.paths).toHaveProperty('/api/bookings');
    expect(res.body.paths).toHaveProperty('/api/pembayarans');
    expect(res.body.components.securitySchemes).toHaveProperty('bearerAuth');
  });

  test('GET /api-docs/ mengembalikan halaman HTML Swagger UI', async () => {
    const res = await request(app).get('/api-docs/');
    expect(res.status).toBe(200);
    expect(res.text).toMatch(/swagger/i);
  });
});
