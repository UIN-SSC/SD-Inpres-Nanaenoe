import PageHeader from "@/components/PageHeader";
import { getDocuments } from "@/lib/firestore-data";
import { getDriveDownloadUrl } from "@/lib/gdrive-urls";
import { Calendar, Download, FileText } from "lucide-react";

export const dynamic = "force-dynamic";

const AGENDA_ITEMS = [
  {
    period: "Juli 2026",
    event: "Masa Pengenalan Lingkungan Sekolah (MPLS) & Awal Tahun Ajaran",
    note: "Minggu ke-2 Juli 2026",
  },
  {
    period: "Agustus 2026",
    event: "Peringatan HUT Kemerdekaan RI & Lomba Antar Kelas",
    note: "17 Agustus 2026",
  },
  {
    period: "September 2026",
    event: "Asesmen Tengah Semester (ATS) Ganjil",
    note: "Minggu ke-3 September 2026",
  },
  {
    period: "November 2026",
    event: "Peringatan Hari Guru Nasional & Pentas Seni Budaya",
    note: "25 November 2026",
  },
  {
    period: "Desember 2026",
    event: "Penilaian Akhir Semester (PAS) Ganjil & Pembagian Rapor",
    note: "Minggu ke-1 – ke-3 Desember 2026",
  },
  {
    period: "Januari 2027",
    event: "Awal Masuk Semester Genap TA 2026/2027",
    note: "Minggu ke-1 Januari 2027",
  },
];

export default async function KalenderPage() {
  const docs = await getDocuments("kalender");

  return (
    <div>
      <PageHeader
        title="Kalender Akademik"
        subtitle="Jadwal kegiatan pembelajaran, ujian semester, hari libur, dan agenda penting tahun ajaran 2026/2027."
        breadcrumbs={[
          { label: "Akademik" },
          { label: "Kalender Akademik" },
        ]}
      />

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#13315C]">
                Agenda Akademik Utama
              </h2>
              <p className="text-xs text-slate-500">
                Tahun Ajaran 2026/2027
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {AGENDA_ITEMS.map((item) => (
              <div
                key={item.event}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <span className="inline-block text-xs font-bold text-[#1B6B50] bg-emerald-50 px-2.5 py-0.5 rounded-full mb-1">
                    {item.period}
                  </span>
                  <h3 className="font-semibold text-slate-900">{item.event}</h3>
                </div>
                <span className="text-xs font-medium text-slate-500">
                  {item.note}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Unduh PDF Kalender */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <h3 className="font-bold text-lg text-[#13315C] mb-4">
            Dokumen Kalender Akademik (PDF)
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
