jest.mock('../../src/repositories/user.repository');
const bcrypt = require('bcrypt');
const userRepository = require('../../src/repositories/user.repository');
const authService = require('../../src/services/auth.service');
const { hashToken, signRefreshToken } = require('../../src/utils/token');

describe('Auth Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('register berhasil membuat user dengan role Customer dan password ter-hash bcrypt', async () => {
    userRepository.findByEmail.mockResolvedValue(null);
    userRepository.create.mockImplementation(async (data) => ({
      id: 1,
      ...data,
      created_at: new Date('2026-12-28T00:00:00Z')
    }));

    const result = await authService.register({
      nama: 'Budi',
      email: 'Budi@Example.com',
      password: 'password123'
    });

    expect(result.role).toBe('Customer');
    expect(result.email).toBe('budi@example.com');
    expect(result.password).toBeUndefined();
    const createArg = userRepository.create.mock.calls[0][0];
    expect(await bcrypt.compare('password123', createArg.password)).toBe(true);
  });

  test('register menolak email duplikat dengan status 409', async () => {
    userRepository.findByEmail.mockResolvedValue({ id: 1, email: 'budi@example.com' });

    await expect(
      authService.register({
        nama: 'Budi',
        email: 'budi@example.com',
        password: 'password123'
      })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  test('login berhasil mengembalikan access_token, refresh_token, dan data user aman', async () => {
    const hashed = await bcrypt.hash('secret123', 4);
    userRepository.findByEmail.mockResolvedValue({
      id: 7,
      nama: 'Siti',
      email: 'siti@example.com',
      password: hashed,
      role: 'Admin',
      created_at: new Date()
    });
    userRepository.updateById.mockResolvedValue({});

    const result = await authService.login({ email: 'siti@example.com', password: 'secret123' });

    expect(result.access_token).toBeDefined();
    expect(result.refresh_token).toBeDefined();
    expect(result.user.password).toBeUndefined();
    expect(userRepository.updateById).toHaveBeenCalledWith(7, {
      refresh_token: hashToken(result.refresh_token)
    });
  });

  test('login menolak password salah dengan status 401', async () => {
    const hashed = await bcrypt.hash('secret123', 4);
    userRepository.findByEmail.mockResolvedValue({
      id: 7,
      email: 'siti@example.com',
      password: hashed,
      role: 'Customer'
    });

    await expect(
      authService.login({ email: 'siti@example.com', password: 'wrong' })
    ).rejects.toMatchObject({ statusCode: 401 });
  });

  test('refresh menolak token yang tidak cocok dengan hash tersimpan di DB', async () => {
    const token = signRefreshToken({ id: 9 });
    userRepository.findById.mockResolvedValue({
      id: 9,
      role: 'Customer',
      refresh_token: hashToken('token-lain-di-db')
    });

    await expect(authService.refresh(token)).rejects.toMatchObject({ statusCode: 401 });
  });

  test('logout menghapus hash refresh_token di DB', async () => {
    userRepository.updateById.mockResolvedValue({});
    await authService.logout(5);
    expect(userRepository.updateById).toHaveBeenCalledWith(5, { refresh_token: null });
  });
});
