require('dotenv').config();
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const adminNama = process.env.ADMIN_NAMA || 'Admin Cabox';
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@cabox.com').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    await prisma.user.create({
      data: {
        nama: adminNama,
        email: adminEmail,
        password: hashedPassword,
        role: 'Admin'
      }
    });
    console.log(`Admin berhasil dibuat: ${adminEmail}`);
  } else {
    console.log(`Admin sudah ada: ${adminEmail}`);
  }

  // Seed contoh paket bila tabel masih kosong
  const paketCount = await prisma.paket.count();
  if (paketCount === 0) {
    await prisma.paket.createMany({
      data: [
        {
          nama: 'Basic Strip',
          durasi_menit: 15,
          harga: 35000,
          deskripsi: 'Sesi photobox 15 menit, 2 cetak strip.'
        },
        {
          nama: 'Couple Box',
          durasi_menit: 30,
          harga: 65000,
          deskripsi: 'Sesi photobox 30 menit, 4 cetak strip + softcopy.'
        },
        {
          nama: 'Party Group',
          durasi_menit: 45,
          harga: 95000,
          deskripsi: 'Sesi photobox grup maksimal 6 orang, unlimited softcopy.'
        }
      ]
    });
    console.log('Sample paket berhasil ditambahkan');
  }

  // Seed contoh jadwal bila tabel masih kosong
  const jadwalCount = await prisma.jadwal.count();
  if (jadwalCount === 0) {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000 + 7 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    await prisma.jadwal.createMany({
      data: [
        {
          tanggal: tomorrow,
          jam_mulai: '10:00:00',
          jam_selesai: '11:00:00',
          lokasi: 'Booth A',
          status: 'Tersedia'
        },
        {
          tanggal: tomorrow,
          jam_mulai: '11:00:00',
          jam_selesai: '12:00:00',
          lokasi: 'Booth A',
          status: 'Tersedia'
        },
        {
          tanggal: tomorrow,
          jam_mulai: '13:00:00',
          jam_selesai: '14:00:00',
          lokasi: 'Booth B',
          status: 'Tersedia'
        }
      ]
    });
    console.log('Sample jadwal berhasil ditambahkan');
  }
}

main()
  .catch((err) => {
    console.error('Seed gagal:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
