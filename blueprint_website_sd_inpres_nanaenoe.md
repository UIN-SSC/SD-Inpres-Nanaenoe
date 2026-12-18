# Blueprint Website SD Inpres Nanaenoe

Dokumen spesifikasi teknis dan struktur informasi untuk pembangunan website resmi **SD Inpres Nanaenoe**.

## 1. Tech Stack & Arsitektur Sistem

- **Framework**: Next.js (App Router, TypeScript, Tailwind CSS)
- **Authentication**: Firebase Authentication (Email/Password atau Google Sign-In khusus admin/operator)
- **Database**: Cloud Firestore (data terstruktur, real-time, hemat biaya)
- **Storage Media & Dokumen**: Google Drive API (dokumen PDF, galeri foto/video kegiatan)
- **Deployment & Hosting**: Vercel (CI/CD otomatis dari GitHub)
- **Target Domain**: `sdinpresnanaenoe.sch.id`

### Pembagian Peran Sistem

| Komponen | Fungsi Utama | Contoh Data |
| :--- | :--- | :--- |
| **Firebase Auth** | Login admin, operator, dan kepala sekolah | Akses dashboard `/admin` |
| **Cloud Firestore** | Database utama website | Berita, profil guru, jadwal, pendaftar PPDB, metadata file Drive |
| **Google Drive** | Penyimpanan berkas & galeri media | PDF kalender akademik, formulir PPDB, album foto/video |
| **Vercel** | Hosting global, HTTPS, & API routes | Halaman publik, `/admin`, dan endpoint integrasi Drive |

---

## 2. Struktur Menu Navigasi & Halaman Publik

### Menu Navigasi Utama (Header)
1. **Beranda** (`/`)
2. **Profil** (Dropdown: Sejarah, Visi & Misi, Struktur Organisasi, Data Guru & Staf, Sarana & Prasarana)
3. **Akademik** (Dropdown: Kurikulum, Kalender Akademik, Ekstrakurikuler, Prestasi)
4. **Berita & Kegiatan** (`/berita`)
5. **Galeri** (`/galeri`)
6. **PPDB / Kontak** (`/ppdb`, `/kontak`)

### Urutan Section Halaman Utama (Beranda)
1. **Hero Section**: Foto gedung/kegiatan siswa beresolusi tinggi, tagline singkat, tombol pintas menuju Info PPDB & Profil Sekolah.
2. **Sambutan Kepala Sekolah**: Foto, nama lengkap, dan pesan sambutan singkat dengan tautan baca selengkapnya.
3. **Pengumuman Penting (Ticker/Highlight)**: Informasi mendesak (jadwal ujian, pembagian rapor, libur sekolah).
4. **Statistik Singkat**: Jumlah siswa aktif, guru & staf, ruang kelas, dan status akreditasi.
5. **Berita & Kegiatan Terbaru**: 3–4 kartu artikel/dokumentasi terbaru dari Firestore.
6. **Program Unggulan / Ekstrakurikuler**: Ringkasan kegiatan (Pramuka, Olahraga, Kesenian Daerah, Literasi).
7. **Footer**: Alamat lengkap, nomor WA admin, email resmi, jam operasional, peta Google Maps, dan media sosial.

---

## 3. Struktur Folder Proyek (Next.js App Router)

```text
sd-inpres-nanaenoe/
├── app/
│   ├── page.tsx                    # Beranda (Hero, Sambutan, Pengumuman, Statistik)
│   ├── profil/
│   │   ├── sejarah/page.tsx
│   │   ├── visi-misi/page.tsx
│   │   ├── organisasi/page.tsx
│   │   ├── guru-staf/page.tsx
│   │   └── sarana/page.tsx
│   ├── akademik/
│   │   ├── kurikulum/page.tsx
│   │   ├── kalender/page.tsx
│   │   ├── ekstrakurikuler/page.tsx
│   │   └── prestasi/page.tsx
│   ├── berita/
│   │   ├── page.tsx                # Daftar berita & agenda
│   │   └── [slug]/page.tsx         # Detail artikel
│   ├── galeri/page.tsx             # Album foto & video (bersumber dari Drive)
│   ├── ppdb/page.tsx               # Info, syarat, & formulir pendaftaran
│   ├── kontak/page.tsx             # Form pesan & peta lokasi
│   ├── admin/                      # Dashboard terproteksi Firebase Auth
│   │   ├── page.tsx
│   │   ├── berita/page.tsx
│   │   ├── galeri/page.tsx
│   │   └── ppdb/page.tsx
│   └── api/
│       └── drive/
│           ├── list/route.ts       # Ambil daftar file/album dari folder Drive
│           └── upload/route.ts     # Upload berkas/foto admin ke Drive
├── lib/
│   ├── firebase.ts                 # Client SDK (Firestore & Auth)
│   ├── firebase-admin.ts           # Verifikasi token admin di server
│   └── gdrive.ts                   # Helper Google Drive API
├── components/
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   ├── AnnouncementTicker.tsx
│   └── DriveGalleryGrid.tsx
├── next.config.ts                  # Konfigurasi domain gambar (next/image)
└── .env.local
```

---

## 4. Skema Database Cloud Firestore

### `settings/school_profile`
- `schoolName`: string
- `address`: string
- `whatsapp`: string
- `email`: string
- `principalName`: string
- `principalWelcome`: string
- `principalPhotoDriveId`: string
- `vision`: string
- `mission`: string[]
- `stats`: `{ students: number, teachers: number, classrooms: number, accreditation: string }`

### `teachers/{id}`
- `name`: string
- `nipOptional`: string
- `role`: string
- `classAssigned`: string
- `photoDriveId`: string
- `order`: number

### `posts/{id}`
- `title`: string
- `slug`: string
- `category`: `"pengumuman" | "kegiatan" | "artikel"`
- `excerpt`: string
- `content`: string
- `coverDriveId`: string
- `publishedAt`: timestamp
- `authorUid`: string

### `galleries/{id}`
- `title`: string
- `eventDate`: string
- `driveFolderId`: string
- `type`: `"photo" | "video"`
- `featured`: boolean

### `documents/{id}`
- `title`: string
- `category`: `"kalender" | "kurikulum" | "ppdb"`
- `driveFileId`: string
- `updatedAt`: timestamp

### `ppdb_registrations/{id}`
- `studentName`: string
- `nik`: string
- `birthDate`: string
- `parentName`: string
- `phone`: string
- `address`: string
- `status`: `"pending" | "verified" | "accepted"`
- `createdAt`: timestamp

### `messages/{id}`
- `senderName`: string
- `contact`: string
- `subject`: string
- `body`: string
- `isRead`: boolean
- `createdAt`: timestamp

---

## 5. Pola Integrasi Google Drive & Keamanan

1. **Simpan ID, Bukan Link Langsung**: Di Firestore cukup simpan `driveFileId` atau `driveFolderId`. Gunakan route handler `/api/drive/*` agar tautan tetap konsisten.
2. **Kepemilikan & Kuota File**: Gunakan folder atau Shared Drive milik akun Google resmi **SD Inpres Nanaenoe**, lalu bagikan akses ke kredensial server (atau gunakan OAuth admin saat upload).
3. **Privasi Berkas PPDB**: Dokumen sensitif (KK, Akta Kelahiran, KTP orang tua) **tidak boleh** dibuat publik di Google Drive. Batasi akses hanya untuk admin sekolah.
4. **Caching**: Terapkan caching/revalidasi pada route handler Google Drive agar kuota API tetap hemat saat banyak pengunjung membuka galeri.

---

## 6. Checklist Konfigurasi & Deployment (Vercel)

- [ ] Buat proyek di **Firebase Console**, aktifkan **Authentication** dan **Cloud Firestore**.
- [ ] Terapkan **Firestore Security Rules**:
  - Koleksi publik (`settings`, `teachers`, `posts`, `galleries`, `documents`): `read` publik, `write` hanya admin.
  - Koleksi `ppdb_registrations` & `messages`: `create` publik, `read/update/delete` hanya admin.
- [ ] Aktifkan **Google Drive API** di **Google Cloud Console** dan siapkan kredensial server tanpa menyimpannya ke repository Git.
- [ ] Push source code ke GitHub dan hubungkan ke **Vercel**.
- [ ] Atur Environment Variables di Vercel (`NEXT_PUBLIC_FIREBASE_*`, kredensial Firebase Admin, dan kredensial Google Drive API).
- [ ] Tambahkan domain produksi Vercel dan `sdinpresnanaenoe.sch.id` ke **Firebase Authentication → Authorized Domains**.
- [ ] Pastikan halaman dinamis (berita, pengumuman, PPDB) menggunakan revalidasi atau `force-dynamic`.