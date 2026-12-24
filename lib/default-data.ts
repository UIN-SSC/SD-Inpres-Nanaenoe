import type {
  SchoolProfile,
  Teacher,
  Post,
  GalleryAlbum,
  SchoolDocument,
  DriveFileItem,
  Achievement,
  Extracurricular,
  OrgUnit,
  FacilityItem,
  AgendaItem,
  CurriculumPhase,
} from "./types";

export const DEFAULT_SCHOOL_PROFILE: SchoolProfile = {
  schoolName: "SD Inpres Nanaenoe",
  npsn: "50301xxx",
  address:
    "PX4R+FC7, Nanaenoe, Kec. Nanaet Duabesi, Kabupaten Belu, Nusa Tenggara Timur",
  whatsapp: "6281234567890",
  email: "info@sdinpresnanaenoe.sch.id",
  operatingHours: "Senin – Sabtu, 07.00 – 13.00 WITA",
  mapsEmbedUrl:
    "https://www.google.com/maps?q=-9.2938386,124.9910543&z=17&output=embed",
  principalName: "Maria Goreti Bete, S.Pd.",
  principalWelcome:
    "Puji syukur kita panjatkan ke hadirat Tuhan Yang Maha Esa atas rahmat dan karunia-Nya, sehingga website resmi SD Inpres Nanaenoe dapat hadir sebagai jendela informasi, komunikasi, dan transparansi bagi seluruh orang tua, siswa, alumni, dan masyarakat luas. Kami berkomitmen mencetak generasi yang cerdas, berkarakter Pancasila, serta mencintai budaya dan lingkungan.",
  principalPhotoDriveId: "",
  vision:
    "Terwujudnya peserta didik SD Inpres Nanaenoe yang beriman, berakhlak mulia, cerdas, terampil, dan berwawasan budaya serta lingkungan.",
  mission: [
    "Menanamkan nilai-nilai keimanan, ketakwaan, dan budi pekerti luhur dalam kehidupan sehari-hari di sekolah.",
    "Melaksanakan pembelajaran aktif, kreatif, dan menyenangkan sesuai Kurikulum Merdeka yang berpihak pada murid.",
    "Mengembangkan minat, bakat, dan prestasi siswa melalui kegiatan ekstrakurikuler Pramuka, olahraga, literasi, dan kesenian daerah.",
    "Menciptakan lingkungan sekolah yang bersih, aman, inklusif, dan ramah anak.",
    "Membangun sinergi yang harmonis antara sekolah, orang tua, komite, dan masyarakat sekitar.",
  ],
  history: [
    "SD Inpres Nanaenoe didirikan sebagai bagian dari program Sekolah Dasar Instruksi Presiden (Inpres) untuk memperluas akses pendidikan dasar yang merata bagi anak-anak di wilayah Nanaenoe dan sekitarnya.",
    "Sejak awal berdirinya, sekolah ini telah menjadi pusat pembelajaran dan pembinaan karakter generasi muda di Kabupaten Belu, melahirkan ribuan alumni yang berkarya di berbagai bidang.",
    "Dengan semangat gotong royong antara tenaga pendidik, komite sekolah, dan pemerintah daerah, SD Inpres Nanaenoe terus berbenah meningkatkan mutu layanan pendidikan, sarana prasarana, serta pemanfaatan teknologi informasi.",
  ],
  backupDriveFolderId:
    "https://drive.google.com/drive/folders/1OKnh1OQxPgq6vi8obwBif7Z6a0Il2L4A?usp=sharing",
  stats: {
    students: 186,
    teachers: 14,
    classrooms: 6,
    accreditation: "B",
  },
};

export const DEFAULT_TEACHERS: Teacher[] = [
  {
    id: "t-1",
    name: "Maria Goreti Bete, S.Pd.",
    nipOptional: "19740512 200501 2 008",
    role: "Kepala Sekolah",
    classAssigned: "Manajemen Sekolah",
    photoDriveId: "",
    order: 1,
  },
  {
    id: "t-2",
    name: "Yohanes Baptista Kehi, S.Pd.",
    nipOptional: "19820319 200903 1 004",
    role: "Guru Kelas VI & Koordinator Kurikulum",
    classAssigned: "Kelas VI",
    photoDriveId: "",
    order: 2,
  },
  {
    id: "t-3",
    name: "Fransiska Romana Hoar, S.Pd.",
    nipOptional: "19860814 201402 2 002",
    role: "Guru Kelas V",
    classAssigned: "Kelas V",
    photoDriveId: "",
    order: 3,
  },
  {
    id: "t-4",
    name: "Petrus Paulus Mau, S.Pd.",
    nipOptional: "19891102 201903 1 005",
    role: "Guru PJOK & Pembina Pramuka",
    classAssigned: "Kelas I – VI",
    photoDriveId: "",
    order: 4,
  },
  {
    id: "t-5",
    name: "Agustina Lika, S.Pd.SD",
    nipOptional: "19840425 201001 2 011",
    role: "Guru Kelas I",
    classAssigned: "Kelas I",
    photoDriveId: "",
    order: 5,
  },
  {
    id: "t-6",
    name: "Theresia Bui, S.Pd.",
    nipOptional: "",
    role: "Guru Kelas II",
    classAssigned: "Kelas II",
    photoDriveId: "",
    order: 6,
  },
  {
    id: "t-7",
    name: "Marselinus Tae, S.Pd.",
    nipOptional: "",
    role: "Operator Sekolah & Tata Usaha",
    classAssigned: "Administrasi",
    photoDriveId: "",
    order: 7,
  },
];

export const DEFAULT_POSTS: Post[] = [
  {
    id: "p-1",
    title: "Penerimaan Peserta Didik Baru (PPDB) Tahun Ajaran 2026/2027 Resmi Dibuka",
    slug: "ppdb-tahun-ajaran-2026-2027-resmi-dibuka",
    category: "pengumuman",
    excerpt:
      "Orang tua dan calon wali murid kini dapat mendaftarkan putra-putrinya secara daring melalui portal PPDB resmi SD Inpres Nanaenoe.",
    content: `SD Inpres Nanaenoe resmi membuka Penerimaan Peserta Didik Baru (PPDB) untuk Tahun Ajaran 2026/2027. Pendaftaran terbuka bagi anak usia 6–7 tahun yang berdomisili di sekitar Desa Nanaenoe dan wilayah sekitarnya.\n\nPersyaratan umum yang perlu disiapkan meliputi:\n1. Fotokopi Akta Kelahiran calon peserta didik.\n2. Fotokopi Kartu Keluarga (KK).\n3. Fotokopi KTP Orang Tua/Wali.\n4. Pas foto berwarna ukuran 3x4 sebanyak 2 lembar.\n\nCalon orang tua/wali murid dapat mengisi formulir awal secara daring pada menu PPDB di website ini, kemudian melakukan verifikasi berkas fisik di sekretariat sekolah pada jam kerja (Senin–Sabtu, 07.30–12.00 WITA).`,
    coverDriveId: "",
    publishedAt: "2026-12-10T08:00:00.000Z",
    authorUid: "admin",
  },
  {
    id: "p-2",
    title: "Peringatan Hari Guru Nasional & Pentas Seni Budaya Daerah di SD Inpres Nanaenoe",
    slug: "peringatan-hari-guru-nasional-pentas-seni-budaya",
    category: "kegiatan",
    excerpt:
      "Siswa-siswi menampilkan tarian tradisional Likurai dan pembacaan puisi sebagai bentuk apresiasi kepada seluruh bapak dan ibu guru.",
    content: `Suasana penuh kehangatan menyelimuti halaman SD Inpres Nanaenoe pada perayaan Hari Guru Nasional. Acara diawali dengan upacara bendera yang khidmat, diikuti dengan pentas seni budaya daerah oleh siswa kelas I hingga kelas VI.\n\nPenampilan tarian tradisional dan paduan suara siswa mendapat sambutan meriah dari para guru, komite sekolah, dan orang tua murid yang hadir. Kegiatan ini bertujuan menumbuhkan rasa hormat kepada pendidik sekaligus melestarikan kekayaan budaya lokal Nusa Tenggara Timur.`,
    coverDriveId: "",
    publishedAt: "2026-11-25T09:30:00.000Z",
    authorUid: "admin",
  },
  {
    id: "p-3",
    title: "Program Pojok Baca & Gerakan Literasi 15 Menit Sebelum Jam Pelajaran",
    slug: "program-pojok-baca-gerakan-literasi-sekolah",
    category: "artikel",
    excerpt:
      "Untuk meningkatkan minat baca sejak dini, setiap ruang kelas kini dilengkapi pojok baca tematik dengan koleksi buku cerita bergambar.",
    content: `Kemampuan literasi merupakan fondasi utama keberhasilan belajar di tingkat dasar. SD Inpres Nanaenoe meluncurkan program Gerakan Literasi 15 Menit setiap pagi sebelum pelajaran dimulai.\n\nSetiap ruang kelas dilengkapi rak buku pojok baca berisi buku cerita rakyat, ensiklopedia anak, serta buku pengetahuan populer. Siswa juga diajak menceritakan kembali isi buku yang telah mereka baca setiap hari Jumat.`,
    coverDriveId: "",
    publishedAt: "2026-11-12T07:45:00.000Z",
    authorUid: "admin",
  },
  {
    id: "p-4",
    title: "Jadwal Penilaian Akhir Semester (PAS) Ganjil & Pembagian Rapor",
    slug: "jadwal-penilaian-akhir-semester-ganjil-dan-pembagian-rapor",
    category: "pengumuman",
    excerpt:
      "Informasi lengkap mengenai pelaksanaan ujian semester ganjil, libur akhir semester, dan jadwal pengambilan rapor oleh orang tua.",
    content: `Diberitahukan kepada seluruh orang tua/wali murid kelas I sampai kelas VI bahwa Penilaian Akhir Semester (PAS) Ganjil dilaksanakan pada minggu pertama bulan Desember, dilanjutkan dengan remedial dan pengolahan nilai.\n\nPembagian buku laporan hasil belajar (rapor) dijadwalkan pada hari Sabtu pukul 08.30 WITA. Diharapkan kehadiran orang tua/wali murid tepat waktu di ruang kelas masing-masing.`,
    coverDriveId: "",
    publishedAt: "2026-12-01T06:00:00.000Z",
    authorUid: "admin",
  },
];

export const DEFAULT_GALLERIES: GalleryAlbum[] = [
  {
    id: "g-1",
    title: "Upacara Bendera & Perayaan HUT RI",
    category: "Kegiatan Sekolah",
    eventDate: "2026-08-17",
    driveFolderId: "demo-hut-ri",
    type: "photo",
    featured: true,
    description: "Dokumentasi upacara pengibaran bendera dan lomba tradisional bersama siswa.",
  },
  {
    id: "g-2",
    title: "Perkemahan Sabtu-Minggu (Persami) Pramuka",
    category: "Pramuka",
    eventDate: "2026-10-12",
    driveFolderId: "demo-persami",
    type: "photo",
    featured: true,
    description: "Kegiatan kepramukaan penggalang dan siaga untuk melatih kemandirian.",
  },
  {
    id: "g-3",
    title: "Pentas Seni & Tarian Daerah Belu",
    category: "Seni & Budaya",
    eventDate: "2026-11-25",
    driveFolderId: "demo-pentas-seni",
    type: "photo",
    featured: false,
    description: "Penampilan seni tari tradisional dan paduan suara siswa SD Inpres Nanaenoe.",
  },
];

export const DEFAULT_DOCUMENTS: SchoolDocument[] = [
  {
    id: "doc-1",
    title: "Kalender Akademik SD Inpres Nanaenoe TA 2026/2027 (PDF)",
    category: "kalender",
    driveFileId: "",
    updatedAt: "2026-07-10T00:00:00.000Z",
  },
  {
    id: "doc-2",
    title: "Panduan Implementasi Kurikulum Merdeka Tingkat SD (PDF)",
    category: "kurikulum",
    driveFileId: "",
    updatedAt: "2026-07-15T00:00:00.000Z",
  },
  {
    id: "doc-3",
    title: "Brosur & Formulir Persyaratan PPDB 2026/2027 (PDF)",
    category: "ppdb",
    driveFileId: "",
    updatedAt: "2026-12-05T00:00:00.000Z",
  },
];

export const DEFAULT_DRIVE_DEMO_FILES: DriveFileItem[] = [
  {
    id: "demo-1",
    name: "Upacara Bendera Senin Pagi.jpg",
    mimeType: "image/jpeg",
    createdTime: "2026-08-17T08:00:00.000Z",
  },
  {
    id: "demo-2",
    name: "Kegiatan Belajar Mengajar di Kelas.jpg",
    mimeType: "image/jpeg",
    createdTime: "2026-09-05T09:15:00.000Z",
  },
  {
    id: "demo-3",
    name: "Latihan Pramuka Lapangan Sekolah.jpg",
    mimeType: "image/jpeg",
    createdTime: "2026-10-12T15:30:00.000Z",
  },
  {
    id: "demo-4",
    name: "Pentas Tari Likurai Hari Guru.jpg",
    mimeType: "image/jpeg",
    createdTime: "2026-11-25T10:20:00.000Z",
  },
];

export const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: "ach-1",
    year: "2026",
    title: "Juara 1 Lomba Tari Tradisional Likurai Tingkat Kecamatan",
    category: "Seni & Budaya",
    level: "Kecamatan Nanaet Duabesi",
  },
  {
    id: "ach-2",
    year: "2025",
    title: "Juara 2 Lomba Cerdas Cermat SD",
    category: "Akademik",
    level: "Kabupaten Belu",
  },
  {
    id: "ach-3",
    year: "2025",
    title: "Juara 1 Atletik Lari 60 Meter Putra O2SN SD",
    category: "Olahraga",
    level: "Kecamatan Nanaet Duabesi",
  },
  {
    id: "ach-4",
    year: "2024",
    title: "Regu Penggalang Tergiat Jambore Ranting",
    category: "Kepramukaan",
    level: "Kwartir Ranting",
  },
];

export const DEFAULT_EXTRACURRICULARS: Extracurricular[] = [
  {
    id: "eks-1",
    name: "Pramuka (Siaga & Penggalang)",
    schedule: "Setiap Jumat, 15.00 – 16.30 WITA",
    coach: "Petrus Paulus Mau, S.Pd.",
    desc: "Melatih kemandirian, kepemimpinan, tali-temali, baris-berbaris, serta kepedulian terhadap lingkungan.",
  },
  {
    id: "eks-2",
    name: "Olahraga (Atletik & Sepak Bola Mini)",
    schedule: "Setiap Rabu & Sabtu Pagi",
    coach: "Tim Guru PJOK",
    desc: "Menyalurkan bakat fisik siswa sekaligus mempersiapkan tim sekolah untuk ajang O2SN tingkat kecamatan dan kabupaten.",
  },
  {
    id: "eks-3",
    name: "Kesenian Daerah & Paduan Suara",
    schedule: "Setiap Kamis, 14.30 – 16.00 WITA",
    coach: "Fransiska Romana Hoar, S.Pd.",
    desc: "Latihan tari tradisional Likurai, seni musik daerah, dan paduan suara siswa untuk acara seremonial dan festival budaya.",
  },
  {
    id: "eks-4",
    name: "Klub Literasi & Bercerita",
    schedule: "Setiap Selasa, 13.30 – 14.30 WITA",
    coach: "Yohanes Baptista Kehi, S.Pd.",
    desc: "Mengasah kemampuan membaca pemahaman, menulis cerita pendek, membaca puisi, dan keberanian berbicara di depan umum.",
  },
];

export const DEFAULT_ORG_UNITS: OrgUnit[] = [
  {
    id: "org-komite",
    level: "komite",
    title: "Ketua Komite",
    personName: "",
    desc: "Mitra strategis sekolah dalam mendukung program dan kebijakan pendidikan.",
  },
  {
    id: "org-bendahara",
    level: "staf",
    title: "Bendahara",
    personName: "",
    desc: "Mengelola keuangan, anggaran, serta pelaporan dana operasional sekolah.",
  },
  {
    id: "org-operator",
    level: "staf",
    title: "Operator",
    personName: "",
    desc: "Mengelola pendataan Dapodik, administrasi sistem, dan persuratan sekolah.",
  },
  {
    id: "org-perpus",
    level: "perpus",
    title: "Kepala Perpus",
    personName: "",
    desc: "Mengelola layanan perpustakaan, koleksi buku, dan gerakan literasi sekolah.",
  },
  {
    id: "org-wali-1",
    level: "wali",
    title: "Wali Kelas I",
    personName: "",
    desc: "Pembimbing utama dan pengelola pembelajaran rombongan belajar Kelas I.",
  },
  {
    id: "org-wali-2",
    level: "wali",
    title: "Wali Kelas II",
    personName: "",
    desc: "Pembimbing utama dan pengelola pembelajaran rombongan belajar Kelas II.",
  },
  {
    id: "org-wali-3",
    level: "wali",
    title: "Wali Kelas III",
    personName: "",
    desc: "Pembimbing utama dan pengelola pembelajaran rombongan belajar Kelas III.",
  },
  {
    id: "org-wali-4",
    level: "wali",
    title: "Wali Kelas IV",
    personName: "",
    desc: "Pembimbing utama dan pengelola pembelajaran rombongan belajar Kelas IV.",
  },
  {
    id: "org-wali-5",
    level: "wali",
    title: "Wali Kelas V",
    personName: "",
    desc: "Pembimbing utama dan pengelola pembelajaran rombongan belajar Kelas V.",
  },
  {
    id: "org-wali-6",
    level: "wali",
    title: "Wali Kelas VI",
    personName: "",
    desc: "Pembimbing utama dan pengelola pembelajaran rombongan belajar Kelas VI.",
  },
  {
    id: "org-mapel",
    level: "mapel",
    title: "Guru Mapel",
    personName: "",
    desc: "Mengampu mata pelajaran khusus (Pendidikan Agama & muatan lokal).",
  },
  {
    id: "org-pjok",
    level: "mapel",
    title: "Guru Mapel PJOK",
    personName: "",
    desc: "Mengampu Pendidikan Jasmani, Olahraga, Kesehatan, dan pembinaan atletik.",
  },
  {
    id: "org-siswa",
    level: "bawah",
    title: "Siswa - Siswi",
    personName: "",
    desc: "Peserta didik SD Inpres Nanaenoe dari Kelas I hingga Kelas VI.",
  },
  {
    id: "org-penjaga",
    level: "bawah",
    title: "Penjaga Sekolah",
    personName: "",
    desc: "Menjaga keamanan, kebersihan, dan ketertiban lingkungan sekolah.",
  },
  {
    id: "org-masyarakat",
    level: "bawah",
    title: "Masyarakat",
    personName: "",
    desc: "Orang tua/wali murid dan seluruh masyarakat sekitar Desa Nanaenoe.",
  },
];

export const DEFAULT_FACILITIES: FacilityItem[] = [
  {
    id: "fac-1",
    name: "Ruang Kelas Nyaman (6 Rombel)",
    desc: "Ruang belajar yang terang, berventilasi baik, dilengkapi papan tulis, meja-kursi ergonomis, serta pojok baca kelas.",
  },
  {
    id: "fac-2",
    name: "Perpustakaan Sekolah",
    desc: "Menyediakan koleksi buku pelajaran, buku cerita bergambar, ensiklopedia anak, dan bahan bacaan literasi.",
  },
  {
    id: "fac-3",
    name: "Perangkat Pembelajaran Digital",
    desc: "Proyektor, laptop pembelajaran, dan akses internet untuk mendukung asesmen berbasis komputer serta administrasi sekolah.",
  },
  {
    id: "fac-4",
    name: "Unit Kesehatan Sekolah (UKS)",
    desc: "Ruang pertolongan pertama dilengkapi kotak P3K, tempat tidur periksa, dan pemantauan kesehatan berkala siswa.",
  },
  {
    id: "fac-5",
    name: "Lapangan Upacara & Olahraga",
    desc: "Area terbuka untuk upacara bendera, latihan Pramuka, senam pagi, dan kegiatan olahraga siswa.",
  },
  {
    id: "fac-6",
    name: "Taman Sekolah & Sanitasi Bersih",
    desc: "Lingkungan hijau yang asri serta fasilitas sanitasi dan tempat cuci tangan pakai sabun di setiap area.",
  },
];

export const DEFAULT_ACADEMIC_AGENDA: AgendaItem[] = [
  {
    id: "ag-1",
    period: "Juli 2026",
    event: "Masa Pengenalan Lingkungan Sekolah (MPLS) & Awal Tahun Ajaran",
    note: "Minggu ke-2 Juli 2026",
  },
  {
    id: "ag-2",
    period: "Agustus 2026",
    event: "Peringatan HUT Kemerdekaan RI & Lomba Antar Kelas",
    note: "17 Agustus 2026",
  },
  {
    id: "ag-3",
    period: "September 2026",
    event: "Asesmen Tengah Semester (ATS) Ganjil",
    note: "Minggu ke-3 September 2026",
  },
  {
    id: "ag-4",
    period: "November 2026",
    event: "Peringatan Hari Guru Nasional & Pentas Seni Budaya",
    note: "25 November 2026",
  },
  {
    id: "ag-5",
    period: "Desember 2026",
    event: "Penilaian Akhir Semester (PAS) Ganjil & Pembagian Rapor",
    note: "Minggu ke-1 – ke-3 Desember 2026",
  },
  {
    id: "ag-6",
    period: "Januari 2027",
    event: "Awal Masuk Semester Genap TA 2026/2027",
    note: "Minggu ke-1 Januari 2027",
  },
];

export const DEFAULT_CURRICULUM_PHASES: CurriculumPhase[] = [
  {
    id: "phase-a",
    label: "Fase A (Kelas I – II)",
    desc: "Penguatan fondasi literasi awal, numerasi dasar, motorik halus, serta pembiasaan sikap positif melalui bermain sambil belajar.",
  },
  {
    id: "phase-b",
    label: "Fase B (Kelas III – IV)",
    desc: "Pengenalan IPAS (Ilmu Pengetahuan Alam dan Sosial), pemahaman bacaan kritis, pemecahan masalah matematika, dan kerja kelompok.",
  },
  {
    id: "phase-c",
    label: "Fase C (Kelas V – VI)",
    desc: "Pendalaman materi konseptual, projek P5 berbasis kearifan lokal, kemandirian belajar, dan kesiapan menuju jenjang SMP.",
  },
];

export const DEFAULT_SCHOOL_RULES: string[] = [
  "Siswa hadir di sekolah paling lambat pukul 07.15 WITA sebelum bel masuk berbunyi.",
  "Mengenakan seragam sekolah lengkap, rapi, dan bersih sesuai jadwal hari yang ditetapkan.",
  "Mengikuti apel pagi, doa bersama, serta gerakan literasi 15 menit sebelum pelajaran dimulai.",
  "Menjaga kebersihan ruang kelas, halaman sekolah, serta membuang sampah pada tempatnya.",
  "Bersikap sopan, menghormati guru, tenaga kependidikan, orang tua, dan menyayangi sesama teman.",
  "Apabila berhalangan hadir karena sakit atau keperluan keluarga, orang tua wajib menginformasikan kepada wali kelas.",
];
