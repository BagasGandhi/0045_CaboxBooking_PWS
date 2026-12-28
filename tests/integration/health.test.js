jest.mock('../../src/config/prisma', () => ({
  $queryRaw: jest.fn()
}));

const request = require('supertest');
const prisma = require('../../src/config/prisma');
const app = require('../../src/app');

describe('Integration: Health & 404', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('GET /health mengembalikan 200 UP saat database terhubung', async () => {
    prisma.$queryRaw.mockResolvedValue([{ '?column?': 1 }]);
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('UP');
    expect(res.body.data.database).toBe('Connected');
  });

  test('GET /health mengembalikan 503 DOWN saat database gagal', async () => {
    prisma.$queryRaw.mockRejectedValue(new Error('DB down'));
    const res = await request(app).get('/health');

    expect(res.status).toBe(503);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.status).toBe('DOWN');
  });

  test('GET /api/tidak-ada mengembalikan 404 dengan format envelope standar', async () => {
    const res = await request(app).get('/api/tidak-ada');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/tidak ditemukan/i);
  });
});
