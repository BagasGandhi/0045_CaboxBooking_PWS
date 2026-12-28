jest.mock('../../src/config/prisma', () => ({
  $queryRaw: jest.fn(),
  paket: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    delete: jest.fn()
  },
  booking: {
    count: jest.fn()
  }
}));

const request = require('supertest');
const prisma = require('../../src/config/prisma');
const app = require('../../src/app');
const { signAccessToken } = require('../../src/utils/token');

describe('Integration: Paket Endpoints', () => {
  const adminToken = signAccessToken({ id: 1, role: 'Admin' });
  const customerToken = signAccessToken({ id: 2, role: 'Customer' });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('GET /api/pakets dapat diakses Customer (200)', async () => {
    prisma.paket.findMany.mockResolvedValue([
      { id: 1, nama: 'Basic Strip', durasi_menit: 15, harga: 35000 }
    ]);

    const res = await request(app)
      .get('/api/pakets')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
  });

  test('GET /api/pakets/:id mengembalikan 404 jika tidak ada', async () => {
    prisma.paket.findUnique.mockResolvedValue(null);

    const res = await request(app)
      .get('/api/pakets/999')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/pakets oleh Admin berhasil (201)', async () => {
    prisma.paket.create.mockImplementation(async ({ data }) => ({ id: 3, ...data }));

    const res = await request(app)
      .post('/api/pakets')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ nama: 'Deluxe Box', durasi_menit: 30, harga: 75000, deskripsi: 'Mantap' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.nama).toBe('Deluxe Box');
  });

  test('DELETE /api/pakets/:id mengembalikan 409 jika masih direferensikan Booking', async () => {
    prisma.paket.findUnique.mockResolvedValue({ id: 1, nama: 'Basic Strip', foto: null });
    prisma.booking.count.mockResolvedValue(2);

    const res = await request(app)
      .delete('/api/pakets/1')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });
});
