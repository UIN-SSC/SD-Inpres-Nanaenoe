import PageHeader from "@/components/PageHeader";
import { getSchoolProfile } from "@/lib/firestore-data";
import { DEFAULT_ORG_UNITS } from "@/lib/default-data";
import { Users, Shield, BookOpen, Briefcase } from "lucide-react";

export const dynamic = "force-dynamic";

const UNIT_STYLES = [
  { icon: BookOpen, bg: "bg-blue-100 text-[#13315C]" },
  { icon: Users, bg: "bg-emerald-100 text-[#1B6B50]" },
  { icon: Briefcase, bg: "bg-amber-100 text-amber-700" },
];

export default async function OrganisasiPage() {
  const profile = await getSchoolProfile();
  const units = profile.orgUnits?.length ? profile.orgUnits : DEFAULT_ORG_UNITS;
  const committee = profile.committeeLabel || "Komite Sekolah (Mitra Strategis)";
  const footerTitle =
    profile.orgFooterTitle || "Wali Kelas I – VI & Guru Mata Pelajaran";
  const footerDesc =
    profile.orgFooterDesc ||
    "Setiap rombongan belajar didampingi oleh wali kelas serta guru Pendidikan Agama dan PJOK yang berkoordinasi langsung dengan orang tua/wali murid.";

  return (
    <div>
      <PageHeader
        title="Struktur Organisasi"
        subtitle={`Tata kelola dan pembagian tugas pimpinan serta tenaga kependidikan ${profile.schoolName}.`}
        breadcrumbs={[
          { label: "Profil" },
          { label: "Struktur Organisasi" },
        ]}
      />

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-8">
          {/* Pimpinan */}
          <div className="flex flex-col items-center text-center">
            <div className="px-6 py-4 rounded-2xl bg-[#13315C] text-white shadow-md max-w-sm w-full">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Kepala Sekolah
              </p>
              <p className="font-bold text-lg mt-1">{profile.principalName}</p>
            </div>
            <div className="w-0.5 h-8 bg-slate-300" />
            <div className="px-5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm font-semibold">
              {committee}
            </div>
            <div className="w-0.5 h-8 bg-slate-300" />
          </div>

          {/* Bidang Utama */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {units.map((unit, idx) => {
              const style = UNIT_STYLES[idx % UNIT_STYLES.length];
              const Icon = style.icon;
              return (
                <div
                  key={unit.id}
                  className="rounded-2xl border border-slate-200 p-6 bg-slate-50 space-y-2"
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${style.bg}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-slate-900">{unit.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {unit.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Wali Kelas */}
          <div className="rounded-2xl border border-[#13315C]/15 bg-[#13315C]/5 p-6 flex items-start gap-4">
            <Shield className="w-6 h-6 text-[#13315C] shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-[#13315C]">{footerTitle}</h4>
              <p className="text-sm text-slate-600 mt-1">{footerDesc}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
