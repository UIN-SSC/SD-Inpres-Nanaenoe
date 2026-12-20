import PageHeader from "@/components/PageHeader";
import { getSchoolProfile } from "@/lib/firestore-data";
import { DEFAULT_FACILITIES } from "@/lib/default-data";
import {
  Building2,
  BookOpen,
  Monitor,
  HeartPulse,
  Trees,
  Trophy,
} from "lucide-react";

export const dynamic = "force-dynamic";

const ICONS = [Building2, BookOpen, Monitor, HeartPulse, Trophy, Trees];

export default async function SaranaPage() {
  const profile = await getSchoolProfile();
  const facilities = profile.facilities?.length
    ? profile.facilities
    : DEFAULT_FACILITIES;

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
          {facilities.map((item, idx) => {
            const Icon = ICONS[idx % ICONS.length];
            return (
              <div
                key={item.id}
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
