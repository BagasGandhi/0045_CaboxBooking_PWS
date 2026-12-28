jest.mock('../../src/repositories/jadwal.repository');
const jadwalRepository = require('../../src/repositories/jadwal.repository');
const jadwalService = require('../../src/services/jadwal.service');

describe('Jadwal Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('createJadwal berhasil bila tidak ada slot tumpang tindih', async () => {
    jadwalRepository.findOverlap.mockResolvedValue(null);
    jadwalRepository.create.mockImplementation(async (data) => ({ id: 1, ...data }));

    const result = await jadwalService.createJadwal({
      tanggal: '2027-01-10',
      jam_mulai: '10:00',
      jam_selesai: '11:00',
      lokasi: 'Booth A'
    });

    expect(result.jam_mulai).toBe('10:00:00');
    expect(result.jam_selesai).toBe('11:00:00');
    expect(result.status).toBe('Tersedia');
  });

  test('createJadwal menolak slot tumpang tindih dengan status 409', async () => {
    jadwalRepository.findOverlap.mockResolvedValue({ id: 99 });

    await expect(
      jadwalService.createJadwal({
        tanggal: '2027-01-10',
        jam_mulai: '10:30',
        jam_selesai: '11:30',
        lokasi: 'Booth A'
      })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  test('updateJadwal menolak perubahan slot berstatus Terpesan', async () => {
    jadwalRepository.findById.mockResolvedValue({ id: 2, status: 'Terpesan' });

    await expect(
      jadwalService.updateJadwal(2, {
        tanggal: '2027-01-10',
        jam_mulai: '12:00',
        jam_selesai: '13:00',
        lokasi: 'Booth A'
      })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  test('deleteJadwal menolak penghapusan slot berstatus Terpesan', async () => {
    jadwalRepository.findById.mockResolvedValue({ id: 3, status: 'Terpesan' });

    await expect(jadwalService.deleteJadwal(3)).rejects.toMatchObject({ statusCode: 409 });
  });

  test('getAllJadwals untuk Customer hanya memfilter status Tersedia', async () => {
    jadwalRepository.findAll.mockResolvedValue([]);
    await jadwalService.getAllJadwals({}, { id: 1, role: 'Customer' });

    const whereArg = jadwalRepository.findAll.mock.calls[0][0];
    expect(whereArg.status).toBe('Tersedia');
    expect(whereArg.tanggal).toHaveProperty('gte');
  });
});
