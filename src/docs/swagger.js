const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Cabox Booking RESTful API',
    version: '1.0.0',
    description:
      'Dokumentasi API untuk **0045_CaboxBooking_PWS** — Sistem reservasi dan manajemen studio photobox (Project Akhir Pengembangan Web Service).\n\n' +
      '### Autentikasi\n' +
      '1. Lakukan login melalui `POST /api/auth/login` (atau register melalui `POST /api/auth/register`).\n' +
      '2. Salin nilai `data.access_token`.\n' +
      '3. Klik tombol **Authorize** di kanan atas, masukkan token (tanpa kata `Bearer`), lalu klik **Authorize**.\n\n' +
      '### Format Response Standar\n' +
      '- Sukses: `{ "success": true, "message": "...", "data": ... }`\n' +
      '- Error: `{ "success": false, "message": "...", "errors": ... }`'
  },
  servers: [
    { url: '/', description: 'Server Saat Ini (Otomatis Lokal / Vercel)' },
    { url: 'http://localhost:3000', description: 'Local Development' }
  ],
  tags: [
    { name: 'Health', description: 'Pemeriksaan status server dan koneksi database' },
    { name: 'Auth', description: 'Registrasi, login, refresh token, dan logout (JWT)' },
    { name: 'Profile', description: 'Kelola profil pengguna yang sedang login' },
    { name: 'Users', description: 'CRUDS manajemen pengguna (Khusus Admin)' },
    { name: 'Pakets', description: 'CRUDS paket photobox' },
    { name: 'Jadwals', description: 'CRUDS slot jadwal photobox' },
    { name: 'Bookings', description: 'CRUDS pemesanan sesi photobox' },
    { name: 'Pembayarans', description: 'CRUDS & verifikasi bukti pembayaran' }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Masukkan JWT Access Token dari hasil login'
      }
    },
    schemas: {
      SuccessEnvelope: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Operasi berhasil' },
          data: { nullable: true }
        }
      },
      ErrorEnvelope: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Terjadi kesalahan' },
          errors: { nullable: true }
        }
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          nama: { type: 'string', example: 'Budi Santoso' },
          email: { type: 'string', format: 'email', example: 'budi@example.com' },
          role: { type: 'string', enum: ['Admin', 'Customer'], example: 'Customer' },
          created_at: { type: 'string', format: 'date-time' }
        }
      },
      Paket: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          nama: { type: 'string', example: 'Basic Strip' },
          durasi_menit: { type: 'integer', example: 15 },
          harga: { type: 'integer', example: 35000 },
          deskripsi: { type: 'string', nullable: true, example: 'Sesi 15 menit, 2 cetak strip.' },
          foto: { type: 'string', nullable: true, example: 'uploads/pakets/170000-abc.jpg' }
        }
      },
      Jadwal: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          tanggal: { type: 'string', example: '2027-01-20' },
          jam_mulai: { type: 'string', example: '10:00:00' },
          jam_selesai: { type: 'string', example: '11:00:00' },
          lokasi: { type: 'string', example: 'Booth A' },
          status: { type: 'string', enum: ['Tersedia', 'Terpesan'], example: 'Tersedia' }
        }
      },
      Booking: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          kode_booking: { type: 'string', example: 'BK20261229-0001' },
          user_id: { type: 'integer', example: 2 },
          paket_id: { type: 'integer', example: 1 },
          jadwal_id: { type: 'integer', example: 1 },
          status: {
            type: 'string',
            enum: ['Menunggu Pembayaran', 'Terkonfirmasi', 'Selesai', 'Dibatalkan'],
            example: 'Menunggu Pembayaran'
          },
          catatan: { type: 'string', nullable: true, example: 'Mohon siapkan properti' },
          created_at: { type: 'string', format: 'date-time' }
        }
      },
      Pembayaran: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          booking_id: { type: 'integer', example: 1 },
          metode: { type: 'string', enum: ['Transfer Bank', 'E-Wallet', 'QRIS'], example: 'QRIS' },
          jumlah: { type: 'integer', example: 35000 },
          status: {
            type: 'string',
            enum: ['Menunggu Verifikasi', 'Lunas', 'Ditolak'],
            example: 'Menunggu Verifikasi'
          },
          bukti_bayar: { type: 'string', example: 'uploads/bukti/170000-xyz.png' },
          catatan_admin: { type: 'string', nullable: true, example: null },
          created_at: { type: 'string', format: 'date-time' }
        }
      }
    }
  },
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Cek status server & koneksi PostgreSQL',
        responses: {
          200: { description: 'Server dan database terhubung' },
          503: { description: 'Koneksi database gagal' }
        }
      }
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Registrasi akun Customer baru',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nama', 'email', 'password', 'konfirmasi_password'],
                properties: {
                  nama: { type: 'string', example: 'Budi Santoso' },
                  email: { type: 'string', format: 'email', example: 'budi@example.com' },
                  password: { type: 'string', minLength: 6, example: 'password123' },
                  konfirmasi_password: { type: 'string', example: 'password123' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Registrasi berhasil' },
          400: { description: 'Validasi input gagal' },
          409: { description: 'Email sudah terdaftar' }
        }
      }
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login pengguna dan dapatkan Access Token & Refresh Token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'admin@cabox.com' },
                  password: { type: 'string', example: 'admin123' }
                }
              }
            }
          }
        },
        responses: {
          200: {
            description: 'Login berhasil',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string', example: 'Login berhasil' },
                    data: {
                      type: 'object',
                      properties: {
                        access_token: { type: 'string' },
                        refresh_token: { type: 'string' },
                        user: { $ref: '#/components/schemas/User' }
                      }
                    }
                  }
                }
              }
            }
          },
          401: { description: 'Email atau kata sandi salah' }
        }
      }
    },
    '/api/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Memperbarui Access Token menggunakan Refresh Token (rotasi token)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['refresh_token'],
                properties: {
                  refresh_token: { type: 'string' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Token berhasil diperbarui' },
          401: { description: 'Refresh token tidak valid / kedaluwarsa' }
        }
      }
    },
    '/api/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Logout pengguna (revoke Refresh Token di database)',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Logout berhasil' },
          401: { description: 'Belum terautentikasi' }
        }
      }
    },
    '/api/profile': {
      get: {
        tags: ['Profile'],
        summary: 'Lihat profil pengguna yang sedang login',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Berhasil mengambil profil' },
          401: { description: 'Unauthorized' }
        }
      },
      put: {
        tags: ['Profile'],
        summary: 'Ubah nama profil sendiri',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nama'],
                properties: {
                  nama: { type: 'string', example: 'Bagas Gandhi' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Profil berhasil diperbarui' },
          400: { description: 'Validasi gagal' },
          401: { description: 'Unauthorized' }
        }
      }
    },
    '/api/users': {
      get: {
        tags: ['Users'],
        summary: 'Daftar & cari pengguna (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'search',
            in: 'query',
            schema: { type: 'string' },
            description: 'Cari berdasarkan nama atau email'
          }
        ],
        responses: {
          200: { description: 'Daftar pengguna berhasil diambil' },
          403: { description: 'Forbidden (bukan Admin)' }
        }
      },
      post: {
        tags: ['Users'],
        summary: 'Tambah pengguna baru (Admin only)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nama', 'email', 'password', 'role'],
                properties: {
                  nama: { type: 'string', example: 'Staff Cabox' },
                  email: { type: 'string', format: 'email', example: 'staff@cabox.com' },
                  password: { type: 'string', example: 'password123' },
                  role: { type: 'string', enum: ['Admin', 'Customer'], example: 'Admin' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Pengguna berhasil ditambahkan' },
          400: { description: 'Validasi gagal' },
          403: { description: 'Forbidden' },
          409: { description: 'Email sudah terdaftar' }
        }
      }
    },
    '/api/users/{id}': {
      get: {
        tags: ['Users'],
        summary: 'Detail pengguna berdasarkan ID (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Detail pengguna' },
          404: { description: 'Pengguna tidak ditemukan' }
        }
      },
      put: {
        tags: ['Users'],
        summary: 'Perbarui data pengguna (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nama', 'email', 'role'],
                properties: {
                  nama: { type: 'string', example: 'Staff Updated' },
                  email: { type: 'string', format: 'email', example: 'staff@cabox.com' },
                  role: { type: 'string', enum: ['Admin', 'Customer'] }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Pengguna berhasil diperbarui' },
          404: { description: 'Pengguna tidak ditemukan' },
          409: { description: 'Email sudah digunakan' }
        }
      },
      delete: {
        tags: ['Users'],
        summary: 'Hapus pengguna (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Pengguna berhasil dihapus' },
          404: { description: 'Pengguna tidak ditemukan' },
          409: { description: 'Tidak bisa hapus akun sendiri / masih punya Booking' }
        }
      }
    },
    '/api/pakets': {
      get: {
        tags: ['Pakets'],
        summary: 'Daftar & cari paket photobox',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'search',
            in: 'query',
            schema: { type: 'string' },
            description: 'Cari paket berdasarkan nama'
          }
        ],
        responses: {
          200: { description: 'Daftar paket berhasil diambil' }
        }
      },
      post: {
        tags: ['Pakets'],
        summary: 'Tambah paket photobox (Admin only, opsional upload foto)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nama', 'durasi_menit', 'harga'],
                properties: {
                  nama: { type: 'string', example: 'Deluxe Box' },
                  durasi_menit: { type: 'integer', example: 30 },
                  harga: { type: 'integer', example: 75000 },
                  deskripsi: { type: 'string', example: 'Sesi 30 menit + 4 cetak strip' }
                }
              }
            },
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['nama', 'durasi_menit', 'harga'],
                properties: {
                  nama: { type: 'string' },
                  durasi_menit: { type: 'integer' },
                  harga: { type: 'integer' },
                  deskripsi: { type: 'string' },
                  foto: { type: 'string', format: 'binary' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Paket berhasil ditambahkan' },
          400: { description: 'Validasi gagal' },
          403: { description: 'Forbidden' }
        }
      }
    },
    '/api/pakets/{id}': {
      get: {
        tags: ['Pakets'],
        summary: 'Detail paket berdasarkan ID',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Detail paket' },
          404: { description: 'Paket tidak ditemukan' }
        }
      },
      put: {
        tags: ['Pakets'],
        summary: 'Perbarui paket photobox (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nama', 'durasi_menit', 'harga'],
                properties: {
                  nama: { type: 'string' },
                  durasi_menit: { type: 'integer' },
                  harga: { type: 'integer' },
                  deskripsi: { type: 'string' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Paket berhasil diperbarui' },
          404: { description: 'Paket tidak ditemukan' }
        }
      },
      delete: {
        tags: ['Pakets'],
        summary: 'Hapus paket photobox (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Paket berhasil dihapus' },
          404: { description: 'Paket tidak ditemukan' },
          409: { description: 'Paket masih direferensikan Booking' }
        }
      }
    },
    '/api/jadwals': {
      get: {
        tags: ['Jadwals'],
        summary: 'Daftar & filter slot jadwal (Customer hanya melihat status Tersedia)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'tanggal', in: 'query', schema: { type: 'string', example: '2027-01-20' } },
          { name: 'lokasi', in: 'query', schema: { type: 'string', example: 'Booth A' } }
        ],
        responses: {
          200: { description: 'Daftar jadwal berhasil diambil' }
        }
      },
      post: {
        tags: ['Jadwals'],
        summary: 'Tambah slot jadwal baru (Admin only)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['tanggal', 'jam_mulai', 'jam_selesai', 'lokasi'],
                properties: {
                  tanggal: { type: 'string', example: '2027-01-20' },
                  jam_mulai: { type: 'string', example: '10:00' },
                  jam_selesai: { type: 'string', example: '11:00' },
                  lokasi: { type: 'string', example: 'Booth A' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Jadwal berhasil ditambahkan' },
          400: { description: 'Validasi gagal' },
          409: { description: 'Rentang waktu tumpang tindih' }
        }
      }
    },
    '/api/jadwals/{id}': {
      get: {
        tags: ['Jadwals'],
        summary: 'Detail jadwal berdasarkan ID',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Detail jadwal' },
          404: { description: 'Jadwal tidak ditemukan' }
        }
      },
      put: {
        tags: ['Jadwals'],
        summary: 'Perbarui slot jadwal (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['tanggal', 'jam_mulai', 'jam_selesai', 'lokasi'],
                properties: {
                  tanggal: { type: 'string', example: '2027-01-20' },
                  jam_mulai: { type: 'string', example: '11:00' },
                  jam_selesai: { type: 'string', example: '12:00' },
                  lokasi: { type: 'string', example: 'Booth A' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Jadwal berhasil diperbarui' },
          409: { description: 'Slot Terpesan / tumpang tindih' }
        }
      },
      delete: {
        tags: ['Jadwals'],
        summary: 'Hapus slot jadwal (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Jadwal berhasil dihapus' },
          409: { description: 'Slot Terpesan / direferensikan Booking' }
        }
      }
    },
    '/api/bookings': {
      get: {
        tags: ['Bookings'],
        summary: 'Daftar & filter booking (Customer hanya melihat miliknya)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Cari kode booking' },
          { name: 'tanggal', in: 'query', schema: { type: 'string' }, description: 'Filter YYYY-MM-DD' },
          {
            name: 'status',
            in: 'query',
            schema: {
              type: 'string',
              enum: ['Menunggu Pembayaran', 'Terkonfirmasi', 'Selesai', 'Dibatalkan']
            }
          },
          {
            name: 'nama',
            in: 'query',
            schema: { type: 'string' },
            description: 'Cari nama pelanggan (khusus Admin)'
          }
        ],
        responses: {
          200: { description: 'Daftar booking berhasil diambil' }
        }
      },
      post: {
        tags: ['Bookings'],
        summary: 'Buat booking baru (Customer only, transaksi atomik mengunci slot)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['paket_id', 'jadwal_id'],
                properties: {
                  paket_id: { type: 'integer', example: 1 },
                  jadwal_id: { type: 'integer', example: 1 },
                  catatan: { type: 'string', example: 'Mohon siapkan properti' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Booking berhasil dibuat' },
          400: { description: 'Validasi gagal / slot sudah lewat' },
          404: { description: 'Paket atau jadwal tidak ditemukan' },
          409: { description: 'Slot sudah dipesan' }
        }
      }
    },
    '/api/bookings/{id}': {
      get: {
        tags: ['Bookings'],
        summary: 'Detail booking berdasarkan ID',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Detail booking' },
          404: { description: 'Booking tidak ditemukan' }
        }
      },
      put: {
        tags: ['Bookings'],
        summary: 'Update status booking menjadi Selesai atau Dibatalkan (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: {
                  status: {
                    type: 'string',
                    enum: ['Menunggu Pembayaran', 'Terkonfirmasi', 'Selesai', 'Dibatalkan']
                  }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Status booking diperbarui' },
          409: { description: 'Transisi status tidak diizinkan' }
        }
      },
      delete: {
        tags: ['Bookings'],
        summary: 'Hapus booking berstatus Dibatalkan (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Booking berhasil dihapus' },
          409: { description: 'Hanya booking Dibatalkan yang dapat dihapus' }
        }
      }
    },
    '/api/bookings/{id}/batal': {
      put: {
        tags: ['Bookings'],
        summary: 'Batalkan booking & kembalikan slot menjadi Tersedia (Customer/Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Booking berhasil dibatalkan' },
          409: { description: 'Booking tidak dapat dibatalkan' }
        }
      }
    },
    '/api/pembayarans': {
      get: {
        tags: ['Pembayarans'],
        summary: 'Daftar & filter pembayaran (Customer hanya melihat miliknya)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Cari kode booking' },
          {
            name: 'metode',
            in: 'query',
            schema: { type: 'string', enum: ['Transfer Bank', 'E-Wallet', 'QRIS'] }
          },
          {
            name: 'status',
            in: 'query',
            schema: { type: 'string', enum: ['Menunggu Verifikasi', 'Lunas', 'Ditolak'] }
          }
        ],
        responses: {
          200: { description: 'Daftar pembayaran berhasil diambil' }
        }
      },
      post: {
        tags: ['Pembayarans'],
        summary: 'Unggah bukti pembayaran (Customer only, multipart/form-data)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['booking_id', 'metode', 'bukti_bayar'],
                properties: {
                  booking_id: { type: 'integer' },
                  metode: { type: 'string', enum: ['Transfer Bank', 'E-Wallet', 'QRIS'] },
                  bukti_bayar: { type: 'string', format: 'binary', description: 'JPG/PNG maks 2 MB' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Bukti pembayaran berhasil dikirim' },
          400: { description: 'Validasi atau file tidak valid' },
          409: { description: 'Status booking tidak valid / masih menunggu verifikasi' }
        }
      }
    },
    '/api/pembayarans/{id}': {
      get: {
        tags: ['Pembayarans'],
        summary: 'Detail pembayaran berdasarkan ID',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Detail pembayaran' },
          404: { description: 'Pembayaran tidak ditemukan' }
        }
      },
      put: {
        tags: ['Pembayarans'],
        summary: 'Verifikasi pembayaran menjadi Lunas atau Ditolak (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: {
                  status: { type: 'string', enum: ['Lunas', 'Ditolak'], example: 'Lunas' },
                  catatan_admin: { type: 'string', example: 'Bukti transfer valid' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Pembayaran berhasil diverifikasi' },
          400: { description: 'Alasan penolakan wajib diisi saat Ditolak' },
          409: { description: 'Pembayaran sudah diverifikasi sebelumnya' }
        }
      },
      delete: {
        tags: ['Pembayarans'],
        summary: 'Hapus pembayaran berstatus Ditolak (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Pembayaran berhasil dihapus' },
          409: { description: 'Hanya pembayaran Ditolak yang dapat dihapus' }
        }
      }
    }
  }
};

module.exports = swaggerSpec;
