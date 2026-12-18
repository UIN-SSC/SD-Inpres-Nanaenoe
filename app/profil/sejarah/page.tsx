import PageHeader from "@/components/PageHeader";
import { getSchoolProfile } from "@/lib/firestore-data";
import { Landmark, CalendarDays, Users } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SejarahPage() {
  const profile = await getSchoolProfile();

  return (
    <div>
      <PageHeader
        title={`Sejarah ${profile.schoolName}`}
        subtitle="Perjalanan dedikasi dalam mencerdaskan kehidupan bangsa di wilayah Nanaenoe, Kabupaten Belu."
        breadcrumbs={[
          { label: "Profil" },
          { label: "Sejarah Sekolah" },
        ]}
      />

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#13315C]/10 text-[#13315C] flex items-center justify-center">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#13315C]">
                Latar Belakang Pendirian
              </h2>
              <p className="text-xs text-slate-500">
                Sekolah Dasar Negeri / Inpres di Kabupaten Belu, NTT
              </p>
            </div>
          </div>

          <div className="space-y-4 text-slate-700 leading-relaxed">
            {(profile.history ?? []).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Komitmen Berkelanjutan</h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Terus beradaptasi dengan perkembangan zaman melalui penerapan
                Kurikulum Merdeka dan digitalisasi layanan informasi sekolah.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#1B6B50] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Sinergi Masyarakat</h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Didukung penuh oleh komite sekolah, orang tua murid, dan tokoh
                masyarakat Desa Nanaenoe demi kemajuan pendidikan anak.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
