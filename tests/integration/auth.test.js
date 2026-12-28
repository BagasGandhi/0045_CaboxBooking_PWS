jest.mock('../../src/config/prisma', () => ({
  $queryRaw: jest.fn(),
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn()
  }
}));

const request = require('supertest');
const bcrypt = require('bcrypt');
const prisma = require('../../src/config/prisma');
const app = require('../../src/app');

describe('Integration: Auth Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('POST /api/auth/register berhasil (201)', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockImplementation(async ({ data }) => ({
      id: 1,
      ...data,
      created_at: new Date().toISOString()
    }));

    const res = await request(app).post('/api/auth/register').send({
      nama: 'Ani Wijaya',
      email: 'ani@example.com',
      password: 'password123',
      konfirmasi_password: 'password123'
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.role).toBe('Customer');
    expect(res.body.data.password).toBeUndefined();
  });

  test('POST /api/auth/register gagal validasi Zod (400)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      nama: '',
      email: 'bukan-email',
      password: '123',
      konfirmasi_password: '456'
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
  });

  test('POST /api/auth/login berhasil mengembalikan JWT token (200)', async () => {
    const hashed = await bcrypt.hash('password123', 4);
    prisma.user.findUnique.mockResolvedValue({
      id: 2,
      nama: 'Budi',
      email: 'budi@example.com',
      password: hashed,
      role: 'Customer',
      created_at: new Date().toISOString()
    });
    prisma.user.update.mockResolvedValue({});

    const res = await request(app).post('/api/auth/login').send({
      email: 'budi@example.com',
      password: 'password123'
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.access_token).toBeDefined();
    expect(res.body.data.refresh_token).toBeDefined();
  });

  test('POST /api/auth/logout tanpa token mengembalikan 401', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
