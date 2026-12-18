import PageHeader from "@/components/PageHeader";
import { getTeachers } from "@/lib/firestore-data";
import { getDriveImageUrl } from "@/lib/gdrive-urls";
import { UserCheck, GraduationCap } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function GuruStafPage() {
  const teachers = await getTeachers();

  return (
    <div>
      <PageHeader
        title="Data Guru & Staf"
        subtitle="Tenaga pendidik dan kependidikan profesional yang berdedikasi membimbing siswa SD Inpres Nanaenoe."
        breadcrumbs={[
          { label: "Profil" },
          { label: "Data Guru & Staf" },
        ]}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {teachers.map((teacher) => {
            const photoUrl = teacher.photoDriveId
              ? getDriveImageUrl(teacher.photoDriveId)
              : "";

            return (
              <div
                key={teacher.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
              >
                <div className="aspect-[4/3] bg-gradient-to-br from-[#13315C]/10 to-[#1B6B50]/15 flex items-center justify-center overflow-hidden">
                  {photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photoUrl}
                      alt={teacher.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-white shadow-xs flex items-center justify-center text-[#13315C]">
                      <UserCheck className="w-10 h-10" />
                    </div>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#1B6B50] bg-emerald-50 px-2.5 py-0.5 rounded-full w-fit mb-2">
                    <GraduationCap className="w-3.5 h-3.5" />
                    {teacher.classAssigned}
                  </span>
                  <h3 className="font-bold text-slate-900 text-base leading-snug">
                    {teacher.name}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 flex-1">
                    {teacher.role}
                  </p>
                  {teacher.nipOptional && (
                    <p className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100">
                      NIP: {teacher.nipOptional}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
