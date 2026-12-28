const app = require('./app');
const env = require('./config/env');
const prisma = require('./config/prisma');

const server = app.listen(env.port, '0.0.0.0', async () => {
  console.log(`Server Cabox Booking (PWS) berjalan di port ${env.port} [${env.nodeEnv}]`);
  try {
    await prisma.$connect();
    console.log('Koneksi PostgreSQL (Prisma) berhasil');
  } catch (error) {
    console.error('Peringatan: Koneksi PostgreSQL gagal saat startup:', error.message);
  }
});

const shutdown = async (signal) => {
  console.log(`\nMenerima ${signal}, menutup server...`);
  server.close(async () => {
    await prisma.$disconnect();
    console.log('Koneksi database ditutup. Selesai.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
