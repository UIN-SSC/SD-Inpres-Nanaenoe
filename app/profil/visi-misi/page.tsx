import PageHeader from "@/components/PageHeader";
import { getSchoolProfile } from "@/lib/firestore-data";
import { CheckCircle2, Target, Compass } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function VisiMisiPage() {
  const profile = await getSchoolProfile();

  return (
    <div>
      <PageHeader
        title="Visi & Misi Sekolah"
        subtitle={`Arah dan tujuan pendidikan ${profile.schoolName} dalam membentuk generasi penerus bangsa.`}
        breadcrumbs={[
          { label: "Profil" },
          { label: "Visi & Misi" },
        ]}
      />

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {/* Visi */}
        <div className="bg-gradient-to-br from-[#13315C] to-[#1B6B50] text-white rounded-3xl p-8 sm:p-10 shadow-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-amber-300 text-xs font-bold uppercase tracking-wider mb-4">
            <Compass className="w-4 h-4" />
            <span>Visi Sekolah</span>
          </div>
          <blockquote className="text-xl sm:text-2xl font-bold leading-relaxed">
            &ldquo;{profile.vision}&rdquo;
          </blockquote>
        </div>

        {/* Misi */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#1B6B50] flex items-center justify-center">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#13315C]">Misi Sekolah</h2>
              <p className="text-xs text-slate-500">
                Langkah strategis dalam mewujudkan visi pendidikan
              </p>
            </div>
          </div>

          <ul className="space-y-4">
            {profile.mission.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-50 border border-slate-100"
              >
                <CheckCircle2 className="w-5 h-5 text-[#1B6B50] shrink-0 mt-0.5" />
                <span className="text-slate-700 text-sm sm:text-base leading-relaxed">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
