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

      <section className="w-full px-4 sm:px-6 lg:px-10 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {teachers.map((teacher) => {
            const photoUrl = teacher.photoDriveId
              ? getDriveImageUrl(teacher.photoDriveId)
              : "";

            return (
              <div
                key={teacher.id}
                className="bg-white rounded-2xl border border-slate-200 pt-6 pb-5 px-5 shadow-xs hover:shadow-md transition-all flex flex-col items-center text-center"
              >
                <div className="w-32 h-36 sm:w-36 sm:h-44 rounded-2xl overflow-hidden bg-gradient-to-br from-[#13315C]/10 to-[#1B6B50]/15 border-2 border-amber-300/60 shadow-sm flex items-center justify-center shrink-0">
                  {photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photoUrl}
                      alt={teacher.name}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-white shadow-xs flex items-center justify-center text-[#13315C]">
                      <UserCheck className="w-8 h-8" />
                    </div>
                  )}
                </div>
                <div className="pt-4 flex-1 flex flex-col items-center w-full">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#1B6B50] bg-emerald-50 px-2.5 py-0.5 rounded-full mb-2">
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
