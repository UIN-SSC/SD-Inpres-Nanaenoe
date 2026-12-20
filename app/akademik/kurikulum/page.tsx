import PageHeader from "@/components/PageHeader";
import { getDocuments, getSchoolProfile } from "@/lib/firestore-data";
import { DEFAULT_CURRICULUM_PHASES } from "@/lib/default-data";
import { getDriveDownloadUrl } from "@/lib/gdrive-urls";
import { BookOpen, FileText, Download, Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";

const PHASE_COLORS = [
  "text-[#1B6B50]",
  "text-[#13315C]",
  "text-amber-700",
];

export default async function KurikulumPage() {
  const [docs, profile] = await Promise.all([
    getDocuments("kurikulum"),
    getSchoolProfile(),
  ]);

  const title =
    profile.curriculumTitle ||
    "Struktur Kurikulum Merdeka (Fase A, B, & C)";
  const subtitle =
    profile.curriculumSubtitle ||
    "Pembelajaran intrakurikuler dan Projek Penguatan Profil Pelajar Pancasila (P5)";
  const phases = profile.curriculumPhases?.length
    ? profile.curriculumPhases
    : DEFAULT_CURRICULUM_PHASES;
  const subjects =
    profile.curriculumSubjects ||
    "Mata pelajaran mencakup Pendidikan Agama & Budi Pekerti, Pendidikan Pancasila, Bahasa Indonesia, Matematika, IPAS, PJOK, Seni Budaya, serta Muatan Lokal Bahasa/Budaya Daerah.";

  return (
    <div>
      <PageHeader
        title="Kurikulum Sekolah"
        subtitle="Penerapan Kurikulum Merdeka yang berfokus pada pengembangan kompetensi esensial dan karakter Profil Pelajar Pancasila."
        breadcrumbs={[
          { label: "Akademik" },
          { label: "Kurikulum" },
        ]}
      />

      <section className="w-full px-4 sm:px-6 lg:px-10 py-12 space-y-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#1B6B50] flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#13315C]">{title}</h2>
              <p className="text-xs text-slate-500">{subtitle}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {phases.map((phase, idx) => (
              <div
                key={phase.id}
                className="rounded-2xl bg-slate-50 border border-slate-200 p-5"
              >
                <span
                  className={`text-xs font-bold uppercase ${
                    PHASE_COLORS[idx % PHASE_COLORS.length]
                  }`}
                >
                  {phase.label}
                </span>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {phase.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-sm text-amber-950 leading-relaxed">{subjects}</p>
          </div>
        </div>

        {/* Dokumen Kurikulum dari Google Drive */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <h3 className="font-bold text-lg text-[#13315C] mb-4">
            Dokumen Kurikulum (PDF)
          </h3>
          <div className="space-y-3">
            {docs.map((docItem) => (
              <div
                key={docItem.id}
                className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-[#13315C]" />
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">
                      {docItem.title}
                    </p>
                    <p className="text-xs text-slate-400">
                      Diperbarui:{" "}
                      {new Date(docItem.updatedAt).toLocaleDateString("id-ID")}
                    </p>
                  </div>
                </div>
                {docItem.driveFileId ? (
                  <a
                    href={getDriveDownloadUrl(docItem.driveFileId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#13315C] text-white text-xs font-bold hover:bg-[#0F2444]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh PDF</span>
                  </a>
                ) : (
                  <span className="text-xs text-slate-400 italic">
                    Tautan Drive belum ditautkan
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
