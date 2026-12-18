import PageHeader from "@/components/PageHeader";
import {
  Building2,
  BookOpen,
  Monitor,
  HeartPulse,
  Trees,
  Trophy,
} from "lucide-react";

const FACILITIES = [
  {
    name: "Ruang Kelas Nyaman (6 Rombel)",
    desc: "Ruang belajar yang terang, berventilasi baik, dilengkapi papan tulis, meja-kursi ergonomis, serta pojok baca kelas.",
    icon: Building2,
  },
  {
    name: "Perpustakaan Sekolah",
    desc: "Menyediakan koleksi buku pelajaran, buku cerita bergambar, ensiklopedia anak, dan bahan bacaan literasi.",
    icon: BookOpen,
  },
  {
    name: "Perangkat Pembelajaran Digital",
    desc: "Proyektor, laptop pembelajaran, dan akses internet untuk mendukung asesmen berbasis komputer serta administrasi sekolah.",
    icon: Monitor,
  },
  {
    name: "Unit Kesehatan Sekolah (UKS)",
    desc: "Ruang pertolongan pertama dilengkapi kotak P3K, tempat tidur periksa, dan pemantauan kesehatan berkala siswa.",
    icon: HeartPulse,
  },
  {
    name: "Lapangan Upacara & Olahraga",
    desc: "Area terbuka untuk upacara bendera, latihan Pramuka, senam pagi, dan kegiatan olahraga siswa.",
    icon: Trophy,
  },
  {
    name: "Taman Sekolah & Sanitasi Bersih",
    desc: "Lingkungan hijau yang asri serta fasilitas sanitasi dan tempat cuci tangan pakai sabun di setiap area.",
    icon: Trees,
  },
];

export default function SaranaPage() {
  return (
    <div>
      <PageHeader
        title="Sarana & Prasarana"
        subtitle="Fasilitas penunjang kegiatan belajar mengajar yang aman, bersih, dan ramah anak."
        breadcrumbs={[
          { label: "Profil" },
          { label: "Sarana & Prasarana" },
        ]}
      />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FACILITIES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.name}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-[#13315C]/10 text-[#13315C] flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-900 text-lg mb-2">
                  {item.name}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
