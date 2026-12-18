import PageHeader from "@/components/PageHeader";
import { Compass, Trophy, Music, BookOpen, Clock } from "lucide-react";

const EXTRAS = [
  {
    name: "Pramuka (Siaga & Penggalang)",
    schedule: "Setiap Jumat, 15.00 – 16.30 WITA",
    coach: "Petrus Paulus Mau, S.Pd.",
    desc: "Melatih kemandirian, kepemimpinan, tali-temali, baris-berbaris, serta kepedulian terhadap lingkungan.",
    icon: Compass,
  },
  {
    name: "Olahraga (Atletik & Sepak Bola Mini)",
    schedule: "Setiap Rabu & Sabtu Pagi",
    coach: "Tim Guru PJOK",
    desc: "Menyalurkan bakat fisik siswa sekaligus mempersiapkan tim sekolah untuk ajang O2SN tingkat kecamatan dan kabupaten.",
    icon: Trophy,
  },
  {
    name: "Kesenian Daerah & Paduan Suara",
    schedule: "Setiap Kamis, 14.30 – 16.00 WITA",
    coach: "Fransiska Romana Hoar, S.Pd.",
    desc: "Latihan tari tradisional Likurai, seni musik daerah, dan paduan suara siswa untuk acara seremonial dan festival budaya.",
    icon: Music,
  },
  {
    name: "Klub Literasi & Bercerita",
    schedule: "Setiap Selasa, 13.30 – 14.30 WITA",
    coach: "Yohanes Baptista Kehi, S.Pd.",
    desc: "Mengasah kemampuan membaca pemahaman, menulis cerita pendek, membaca puisi, dan keberanian berbicara di depan umum.",
    icon: BookOpen,
  },
];

export default function EkstrakurikulerPage() {
  return (
    <div>
      <PageHeader
        title="Ekstrakurikuler"
        subtitle="Wadah pengembangan minat, bakat, kreativitas, dan karakter siswa di luar jam pelajaran kelas."
        breadcrumbs={[
          { label: "Akademik" },
          { label: "Ekstrakurikuler" },
        ]}
      />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {EXTRAS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.name}
                className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#1B6B50]/10 text-[#1B6B50] flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
                    <Clock className="w-3.5 h-3.5" />
                    {item.schedule}
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#13315C]">{item.name}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Pembina: {item.coach}
                  </p>
                </div>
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
