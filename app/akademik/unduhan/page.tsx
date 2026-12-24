import PageHeader from "@/components/PageHeader";
import { getDocuments } from "@/lib/firestore-data";
import { getDriveDownloadUrl } from "@/lib/gdrive-urls";
import { Download, FileText, FolderDown } from "lucide-react";

export const dynamic = "force-dynamic";

const CATEGORY_LABELS: Record<string, string> = {
  kalender: "Kalender Akademik",
  kurikulum: "Kurikulum",
  ppdb: "Brosur & Formulir PPDB",
  umum: "Dokumen & Formulir Umum",
};

export default async function PusatUnduhanPage() {
  const docs = await getDocuments();

  return (
    <div>
      <PageHeader
        title="Pusat Unduhan & Formulir"
        subtitle="Kumpulan dokumen resmi, kalender akademik, panduan kurikulum, surat izin, dan formulir sekolah."
        breadcrumbs={[
          { label: "Akademik" },
          { label: "Pusat Unduhan" },
        ]}
      />

      <section className="w-full px-4 sm:px-6 lg:px-10 py-12">
        <div className="max-w-5xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#1B6B50] flex items-center justify-center">
              <FolderDown className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#13315C]">
                Daftar Dokumen Tersedia
              </h2>
              <p className="text-xs text-slate-500">
                Klik tombol Unduh untuk membuka atau mengunduh berkas PDF
              </p>
            </div>
          </div>

          {docs.length === 0 ? (
            <p className="text-sm text-slate-500">
              Belum ada dokumen yang tersedia untuk diunduh.
            </p>
          ) : (
            <div className="space-y-3">
              {docs.map((docItem) => (
                <div
                  key={docItem.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-5 h-5 text-[#13315C] shrink-0" />
                    <div className="min-w-0">
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#1B6B50] bg-emerald-100/70 px-2 py-0.5 rounded-full mb-1">
                        {CATEGORY_LABELS[docItem.category] ?? docItem.category}
                      </span>
                      <p className="font-semibold text-slate-800 text-sm truncate">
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
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#13315C] text-white text-xs font-bold hover:bg-[#0F2444] shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Unduh Berkas</span>
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400 italic shrink-0">
                      Tautan belum ditautkan
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
