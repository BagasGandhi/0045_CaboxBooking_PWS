const {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken
} = require('../../src/utils/token');

describe('Token Utility', () => {
  const sampleUser = { id: 42, role: 'Customer' };

  test('signAccessToken dan verifyAccessToken mengembalikan payload id dan role', () => {
    const token = signAccessToken(sampleUser);
    const payload = verifyAccessToken(token);
    expect(payload.id).toBe(42);
    expect(payload.role).toBe('Customer');
  });

  test('signRefreshToken dan verifyRefreshToken mengembalikan payload id', () => {
    const token = signRefreshToken(sampleUser);
    const payload = verifyRefreshToken(token);
    expect(payload.id).toBe(42);
  });

  test('verifyAccessToken melempar error untuk token tidak valid', () => {
    expect(() => verifyAccessToken('token-palsu')).toThrow();
  });

  test('hashToken menghasilkan hash SHA-256 sepanjang 64 karakter hex secara deterministik', () => {
    const h1 = hashToken('abc123');
    const h2 = hashToken('abc123');
    const h3 = hashToken('xyz789');
    expect(h1).toHaveLength(64);
    expect(h1).toBe(h2);
    expect(h1).not.toBe(h3);
  });
});
