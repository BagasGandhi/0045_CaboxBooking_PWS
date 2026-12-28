jest.mock('../../src/repositories/booking.repository');
const bookingRepository = require('../../src/repositories/booking.repository');
const bookingService = require('../../src/services/booking.service');

describe('Booking Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('createBooking berhasil membuat booking dan mengunci slot menjadi Terpesan', async () => {
    const tx = {
      paket: { findUnique: jest.fn().mockResolvedValue({ id: 1, nama: 'Basic', harga: 35000 }) },
      jadwal: {
        findUnique: jest.fn().mockResolvedValue({
          id: 2,
          tanggal: '2099-05-01',
          jam_mulai: '10:00:00',
          status: 'Tersedia'
        }),
        updateMany: jest.fn().mockResolvedValue({ count: 1 })
      },
      booking: {
        create: jest.fn().mockImplementation(async ({ data }) => ({
          id: 10,
          ...data,
          pembayarans: []
        }))
      }
    };
    bookingRepository.runTransaction.mockImplementation((cb) => cb(tx));
    bookingRepository.findLastKodeByPrefix.mockResolvedValue(null);

    const result = await bookingService.createBooking(
      { paket_id: 1, jadwal_id: 2, catatan: 'Coba' },
      { id: 5, role: 'Customer' }
    );

    expect(result.kode_booking).toMatch(/^BK\d{8}-0001$/);
    expect(result.status).toBe('Menunggu Pembayaran');
    expect(result.total_harga).toBe(35000);
    expect(tx.jadwal.updateMany).toHaveBeenCalled();
  });

  test('createBooking menolak slot yang sudah Terpesan dengan status 409', async () => {
    const tx = {
      paket: { findUnique: jest.fn().mockResolvedValue({ id: 1, harga: 35000 }) },
      jadwal: {
        findUnique: jest.fn().mockResolvedValue({
          id: 2,
          tanggal: '2099-05-01',
          jam_mulai: '10:00:00',
          status: 'Terpesan'
        })
      }
    };
    bookingRepository.runTransaction.mockImplementation((cb) => cb(tx));

    await expect(
      bookingService.createBooking({ paket_id: 1, jadwal_id: 2 }, { id: 5, role: 'Customer' })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  test('updateStatusBooking menolak transisi Menunggu Pembayaran langsung ke Selesai', async () => {
    bookingRepository.findById.mockResolvedValue({
      id: 10,
      status: 'Menunggu_Pembayaran'
    });

    await expect(
      bookingService.updateStatusBooking(10, { status: 'Selesai' }, { id: 1, role: 'Admin' })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  test('deleteBooking menolak penghapusan booking yang belum Dibatalkan', async () => {
    bookingRepository.findById.mockResolvedValue({
      id: 11,
      status: 'Terkonfirmasi'
    });

    await expect(bookingService.deleteBooking(11)).rejects.toMatchObject({ statusCode: 409 });
  });
});
