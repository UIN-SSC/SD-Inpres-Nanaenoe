import PageHeader from "@/components/PageHeader";
import { Award, Medal, Trophy } from "lucide-react";

const ACHIEVEMENTS = [
  {
    year: "2026",
    title: "Juara 1 Lomba Tari Tradisional Likurai Tingkat Kecamatan",
    category: "Seni & Budaya",
    level: "Kecamatan Nanaet Duabesi",
  },
  {
    year: "2025",
    title: "Juara 2 Lomba Cerdas Cermat SD",
    category: "Akademik",
    level: "Kabupaten Belu",
  },
  {
    year: "2025",
    title: "Juara 1 Atletik Lari 60 Meter Putra O2SN SD",
    category: "Olahraga",
    level: "Kecamatan Nanaet Duabesi",
  },
  {
    year: "2024",
    title: "Regu Penggalang Tergiat Jambore Ranting",
    category: "Kepramukaan",
    level: "Kwartir Ranting",
  },
];

export default function PrestasiPage() {
  return (
    <div>
      <PageHeader
        title="Prestasi Siswa"
        subtitle="Pencapaian membanggakan peserta didik SD Inpres Nanaenoe di bidang akademik, olahraga, seni, dan kepramukaan."
        breadcrumbs={[
          { label: "Akademik" },
          { label: "Prestasi" },
        ]}
      />

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ACHIEVEMENTS.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex items-start gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center shrink-0">
                {idx % 2 === 0 ? (
                  <Trophy className="w-6 h-6" />
                ) : (
                  <Medal className="w-6 h-6" />
                )}
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold bg-[#13315C] text-white px-2.5 py-0.5 rounded-full">
                    {item.year}
                  </span>
                  <span className="text-xs font-semibold text-[#1B6B50]">
                    {item.category}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-base leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-500 inline-flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-amber-500" />
                  Tingkat {item.level}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
