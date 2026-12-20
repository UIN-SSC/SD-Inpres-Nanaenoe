import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Calendar,
  Compass,
  Music,
  Trophy,
  Users,
  UserCheck,
  Sparkles,
} from "lucide-react";
import AnnouncementTicker from "@/components/AnnouncementTicker";
import TeacherCarousel from "@/components/TeacherCarousel";
import { getPosts, getSchoolProfile, getTeachers } from "@/lib/firestore-data";
import { getDriveImageUrl } from "@/lib/gdrive-urls";

export const dynamic = "force-dynamic";

const FEATURED_PROGRAMS = [
  {
    title: "Gerakan Pramuka",
    description:
      "Membentuk karakter disiplin, mandiri, peduli sesama, dan cinta alam melalui latihan rutin Siaga & Penggalang.",
    icon: Compass,
    color: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    title: "Olahraga & Kesehatan",
    description:
      "Pembinaan atletik, sepak bola mini, bola voli, dan senam kesegaran jasmani untuk tubuh yang sehat dan sportif.",
    icon: Trophy,
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    title: "Kesenian Daerah",
    description:
      "Pelestarian tari tradisional Likurai, musik sasando/gong, serta seni suara untuk mencintai budaya lokal NTT.",
    icon: Music,
    color: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    title: "Literasi & Pojok Baca",
    description:
      "Pembiasaan membaca 15 menit sebelum pelajaran dimulai guna menumbuhkan daya pikir kritis dan gemar membaca.",
    icon: BookOpen,
    color: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
];

export default async function HomePage() {
  const [profile, posts, teachers] = await Promise.all([
    getSchoolProfile(),
    getPosts(6),
    getTeachers(),
  ]);

  const latestPosts = posts.slice(0, 4);
  const principalImg = profile.principalPhotoDriveId
    ? getDriveImageUrl(profile.principalPhotoDriveId)
    : "";

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-[#0F2444] text-white">
        {/* Foto Gedung Sekolah sebagai Background */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-sekolah.jpg"
          alt={`Gedung ${profile.schoolName}`}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#0F2444]/50" />
        <div className="relative z-10 w-full px-4 sm:px-6 lg:px-10 py-12 sm:py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-amber-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Website Resmi {profile.schoolName}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight tracking-tight">
                Membangun Generasi{" "}
                <span className="text-amber-300">Cerdas, Berkarakter,</span> dan
                Berbudaya
              </h1>

              <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
                Selamat datang di portal informasi resmi {profile.schoolName}.
                Bersama tenaga pendidik berdedikasi, kami menghadirkan
                lingkungan belajar yang ramah anak, inklusif, dan berprestasi.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/ppdb"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-sm hover:bg-amber-300 shadow-lg transition-all"
                >
                  <span>Info &amp; Daftar PPDB</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/profil/visi-misi"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 border border-white/25 text-white font-semibold text-sm hover:bg-white/20 transition-all"
                >
                  <span>Profil Sekolah</span>
                </Link>
              </div>
            </div>

            {/* Hero Visual Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 p-6 sm:p-8 shadow-2xl space-y-5">
                <div className="flex items-center justify-between border-b border-white/15 pb-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-amber-300 font-bold">
                      Tahun Ajaran 2026/2027
                    </p>
                    <h2 className="text-xl font-bold text-white mt-0.5">
                      Sekolah Ramah Anak
                    </h2>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-emerald-500/25 border border-emerald-300/40 text-emerald-200 text-xs font-bold">
                    Akreditasi {profile.stats.accreditation}
                  </span>
                </div>

                <ul className="space-y-3 text-sm text-slate-100">
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span>
                      Implementasi Kurikulum Merdeka yang berpihak pada potensi
                      setiap peserta didik.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span>
                      Pembinaan karakter Pancasila, literasi harian, dan
                      pelestarian budaya lokal.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <span>
                      Layanan PPDB Online yang mudah, cepat, dan transparan bagi
                      orang tua.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Sekilas Info / Pengumuman (Running Text) */}
      <AnnouncementTicker
        announcements={posts}
        manualItems={profile.runningTextItems}
        mode={profile.runningTextMode}
      />

      {/* 4. Statistik Singkat */}
      <section className="w-full px-4 sm:px-6 lg:px-10 -mt-2 pt-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#13315C] flex items-center justify-center shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#13315C]">
                {profile.stats.students}
              </p>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Siswa Aktif
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#1B6B50] flex items-center justify-center shrink-0">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#1B6B50]">
                {profile.stats.teachers}
              </p>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Guru &amp; Staf
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-amber-600">
                {profile.stats.classrooms}
              </p>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Ruang Kelas
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-indigo-700">
                {profile.stats.accreditation}
              </p>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Akreditasi Sekolah
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Sambutan Kepala Sekolah & Tautan Eksternal Kemendikdasmen */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-9 bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs flex items-center">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center w-full">
              <div className="md:col-span-4 flex justify-center">
                <div className="w-52 h-60 sm:w-56 sm:h-64 rounded-2xl overflow-hidden bg-gradient-to-br from-[#13315C] to-[#1B6B50] border-4 border-amber-300/60 shadow-lg flex items-center justify-center">
                  {principalImg ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={principalImg}
                      alt={profile.principalName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center text-white p-6">
                      <UserCheck className="w-16 h-16 mx-auto text-amber-300 mb-3" />
                      <p className="text-sm font-bold">{profile.principalName}</p>
                      <p className="text-xs text-slate-300 mt-1">
                        Kepala Sekolah
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="md:col-span-8 space-y-4">
                <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#1B6B50] bg-emerald-50 px-3 py-1 rounded-full">
                  Sambutan Kepala Sekolah
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#13315C]">
                  {profile.principalName}
                </h2>
                <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                  &ldquo;{profile.principalWelcome}&rdquo;
                </p>
                <div className="pt-2 flex flex-wrap gap-4">
                  <Link
                    href="/profil/sejarah"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#13315C] hover:text-[#1B6B50] transition-colors"
                  >
                    <span>Baca Sejarah &amp; Profil Lengkap</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/profil/guru-staf"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#13315C] transition-colors"
                  >
                    <span>Kenali Tenaga Pendidik →</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Tautan Eksternal Kemendikdasmen di Samping Kanan */}
          <aside className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3 sm:gap-4">
            {/* 1. Verval Peserta Didik */}
            <a
              href="https://sso.data.kemendikdasmen.go.id/sys/login?appkey=348310F2-0262-4F5D-B7D1-41F92ECDCA93"
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:border-[#13315C]/40 hover:shadow-md transition-all flex flex-col items-center text-center gap-2.5 flex-1 justify-center"
            >
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 group-hover:text-[#13315C]">
                VERVAL PESERTA DIDIK
              </span>
              <div className="flex items-center gap-2.5">
                <svg
                  viewBox="0 0 48 48"
                  className="w-10 h-10 shrink-0"
                  aria-hidden="true"
                >
                  <rect width="48" height="48" rx="10" fill="#60A5FA" fillOpacity="0.18" />
                  <path d="M10 14c6-2 11 0 13 2v20c-2-2-7-3-13-1V14z" fill="#60A5FA" />
                  <path d="M38 14c-6-2-11 0-13 2v20c2-2 7-3 13-1V14z" fill="#1E3A8A" />
                </svg>
                <div className="text-left leading-tight">
                  <span className="block font-extrabold text-sm text-slate-900 group-hover:text-[#13315C]">
                    Rumah
                  </span>
                  <span className="block font-extrabold text-sm text-slate-900 group-hover:text-[#13315C]">
                    Pendidikan
                  </span>
                </div>
              </div>
            </a>

            {/* 2. Verval PTK */}
            <a
              href="https://sso.data.kemendikdasmen.go.id/sys/login?appkey=213A9001-2650-47AF-85AC-DDEF05BD1C14&callback=https%3A%2F%2Fvervalptk.data.kemendikdasmen.go.id%2Flogin"
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:border-[#13315C]/40 hover:shadow-md transition-all flex flex-col items-center text-center gap-2.5 flex-1 justify-center"
            >
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 group-hover:text-[#13315C]">
                VERVAL PTK
              </span>
              <div className="flex items-center gap-2.5">
                <svg
                  viewBox="0 0 48 48"
                  className="w-10 h-10 shrink-0"
                  aria-hidden="true"
                >
                  <rect width="48" height="48" rx="10" fill="#60A5FA" fillOpacity="0.18" />
                  <path d="M10 14c6-2 11 0 13 2v20c-2-2-7-3-13-1V14z" fill="#60A5FA" />
                  <path d="M38 14c-6-2-11 0-13 2v20c2-2 7-3 13-1V14z" fill="#1E3A8A" />
                </svg>
                <div className="text-left leading-tight">
                  <span className="block font-extrabold text-sm text-slate-900 group-hover:text-[#13315C]">
                    Rumah
                  </span>
                  <span className="block font-extrabold text-sm text-slate-900 group-hover:text-[#13315C]">
                    Pendidikan
                  </span>
                </div>
              </div>
            </a>

            {/* 3. PTK Datadik */}
            <a
              href="https://sso.datadik.kemendikdasmen.go.id/app/4031C604-124C-4057-8631-99E0152C4C70"
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:border-[#13315C]/40 hover:shadow-md transition-all flex items-center justify-center gap-3 flex-1"
            >
              <svg
                viewBox="0 0 48 48"
                className="w-11 h-11 shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M12 8h26v26h-8V16H12V8z"
                  fill="#2563EB"
                />
                <path
                  d="M10 18h14v14l-6 8h-8V18z"
                  fill="#F59E0B"
                />
                <circle cx="24" cy="24" r="4" fill="#FFFFFF" />
              </svg>
              <div className="text-left">
                <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-900 group-hover:text-[#13315C]">
                  PTK DATADIK
                </span>
                <span className="block text-[11px] text-slate-500">
                  SSO Dapodik ↗
                </span>
              </div>
            </a>
          </aside>
        </div>

        {/* Baris Tenaga Pendidik (5 Card, Geser Otomatis Tiap 10 Detik) */}
        <TeacherCarousel teachers={teachers} />
      </section>

      {/* 5. Berita & Kegiatan Terbaru */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#1B6B50]">
              Informasi Terkini
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#13315C] mt-1">
              Berita &amp; Kegiatan Terbaru
            </h2>
          </div>
          <Link
            href="/berita"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#13315C] hover:text-[#1B6B50]"
          >
            <span>Lihat Semua Berita</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {latestPosts.map((post) => {
            const coverUrl = post.coverDriveId
              ? getDriveImageUrl(post.coverDriveId)
              : "";
            const badgeColor =
              post.category === "pengumuman"
                ? "bg-amber-100 text-amber-800"
                : post.category === "kegiatan"
                ? "bg-emerald-100 text-emerald-800"
                : "bg-blue-100 text-blue-800";

            return (
              <article
                key={post.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
              >
                <div className="aspect-[16/10] bg-gradient-to-br from-[#13315C]/10 to-[#1B6B50]/15 flex items-center justify-center overflow-hidden">
                  {coverUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={coverUrl}
                      alt={post.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <BookOpen className="w-10 h-10 text-[#13315C]/30" />
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full ${badgeColor}`}
                    >
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(post.publishedAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-2 mb-2">
                    <Link
                      href={`/berita/${post.slug}`}
                      className="hover:text-[#13315C]"
                    >
                      {post.title}
                    </Link>
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-3 flex-1 leading-relaxed">
                    {post.excerpt}
                  </p>
                  <Link
                    href={`/berita/${post.slug}`}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#1B6B50] hover:underline"
                  >
                    <span>Baca Selengkapnya</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 6. Program Unggulan / Ekstrakurikuler */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-14">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#1B6B50]">
            Pengembangan Bakat &amp; Karakter
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#13315C] mt-1">
            Program Unggulan &amp; Ekstrakurikuler
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Mendukung tumbuh kembang siswa secara menyeluruh melalui kegiatan
            akademik dan non-akademik yang terarah.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURED_PROGRAMS.map((prog) => {
            const Icon = prog.icon;
            return (
              <div
                key={prog.title}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-all"
              >
                <div
                  className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-4 ${prog.color}`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-900 text-lg mb-2">
                  {prog.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {prog.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-8">
          <Link
            href="/akademik/ekstrakurikuler"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#13315C]/25 text-[#13315C] font-bold text-sm hover:bg-[#13315C] hover:text-white transition-colors"
          >
            <span>Lihat Semua Ekstrakurikuler</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
