jest.mock('../../src/config/prisma', () => ({
  $queryRaw: jest.fn(),
  user: {
    findMany: jest.fn(),
    findUnique: jest.fn()
  },
  paket: {
    findMany: jest.fn(),
    create: jest.fn()
  },
  jadwal: {
    findFirst: jest.fn(),
    create: jest.fn()
  }
}));

const request = require('supertest');
const prisma = require('../../src/config/prisma');
const app = require('../../src/app');
const { signAccessToken } = require('../../src/utils/token');

describe('Integration: Authentication & RBAC', () => {
  const customerToken = signAccessToken({ id: 10, role: 'Customer' });
  const adminToken = signAccessToken({ id: 1, role: 'Admin' });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('Request tanpa token ke protected endpoint mengembalikan 401', async () => {
    const res = await request(app).get('/api/pakets');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('Customer tidak boleh mengakses GET /api/users (403)', async () => {
    const res = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test('Customer tidak boleh membuat Paket (403)', async () => {
    const res = await request(app)
      .post('/api/pakets')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ nama: 'Ilegal', durasi_menit: 15, harga: 10000 });

    expect(res.status).toBe(403);
  });

  test('Admin dapat mengakses GET /api/users (200)', async () => {
    prisma.user.findMany.mockResolvedValue([
      { id: 1, nama: 'Admin', email: 'admin@cabox.com', role: 'Admin', created_at: new Date() }
    ]);

    const res = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].password).toBeUndefined();
  });
});
