import PageHeader from "@/components/PageHeader";
import { getSchoolProfile } from "@/lib/firestore-data";
import { DEFAULT_SCHOOL_RULES } from "@/lib/default-data";
import { CheckCircle2, Clock, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function TataTertibPage() {
  const profile = await getSchoolProfile();
  const rules = profile.schoolRules?.length
    ? profile.schoolRules
    : DEFAULT_SCHOOL_RULES;
  const scheduleNote =
    profile.schoolScheduleNote ||
    "Kegiatan belajar mengajar berlangsung Senin – Sabtu mulai pukul 07.30 WITA hingga selesai sesuai jenjang kelas masing-masing.";

  return (
    <div>
      <PageHeader
        title="Tata Tertib & Jam Belajar"
        subtitle={`Pedoman kedisiplinan dan jadwal kegiatan harian peserta didik ${profile.schoolName}.`}
        breadcrumbs={[
          { label: "Akademik" },
          { label: "Tata Tertib & Jam Belajar" },
        ]}
      />

      <section className="w-full px-4 sm:px-6 lg:px-10 py-12 space-y-8">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex items-start gap-3.5">
            <Clock className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-bold text-amber-950 text-base">
                Waktu Belajar Sekolah
              </h2>
              <p className="text-sm text-amber-900 mt-1 leading-relaxed">
                {scheduleNote}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#13315C]/10 text-[#13315C] flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#13315C]">
                  Tata Tertib Peserta Didik
                </h2>
                <p className="text-xs text-slate-500">
                  Berlaku bagi seluruh siswa Kelas I – VI
                </p>
              </div>
            </div>

            <ul className="space-y-3.5">
              {rules.map((rule, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#1B6B50] shrink-0 mt-0.5" />
                  <span className="text-sm sm:text-base text-slate-700 leading-relaxed">
                    {rule}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
