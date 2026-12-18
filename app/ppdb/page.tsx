import PageHeader from "@/components/PageHeader";
import PpdbFormClient from "@/components/PpdbFormClient";
import { getDocuments } from "@/lib/firestore-data";
import { getDriveDownloadUrl } from "@/lib/gdrive-urls";
import { CheckCircle2, Download, FileText, ShieldAlert } from "lucide-react";

export const dynamic = "force-dynamic";

const REQUIREMENTS = [
  "Berusia minimal 6 tahun pada tanggal 1 Juli tahun berjalan (prioritas 7 tahun).",
  "Fotokopi Akta Kelahiran atau Surat Keterangan Lahir (2 lembar).",
  "Fotokopi Kartu Keluarga (KK) terbaru (2 lembar).",
  "Fotokopi KTP Orang Tua / Wali murid (1 lembar).",
  "Pas foto berwarna ukuran 3x4 sebanyak 2 lembar (diserahkan saat verifikasi).",
];

export default async function PpdbPage() {
  const docs = await getDocuments("ppdb");

  return (
    <div>
      <PageHeader
        title="Penerimaan Peserta Didik Baru (PPDB)"
        subtitle="Informasi persyaratan, alur pendaftaran, dan formulir pendaftaran daring SD Inpres Nanaenoe."
        breadcrumbs={[{ label: "PPDB" }]}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Info & Syarat */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-[#13315C]">
                Persyaratan Pendaftaran
              </h2>
              <ul className="space-y-3">
                {REQUIREMENTS.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-[#1B6B50] shrink-0 mt-0.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-950 leading-relaxed">
                <p className="font-bold mb-1">Privasi Berkas Keluarga</p>
                <p>
                  Dokumen sensitif (KK, Akta Kelahiran, KTP orang tua) diserahkan
                  langsung ke panitia sekolah saat verifikasi fisik dan tidak
                  dipublikasikan secara terbuka.
                </p>
              </div>
            </div>

            {docs.length > 0 && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3">
                <h3 className="font-bold text-base text-[#13315C]">
                  Unduh Brosur &amp; Formulir
                </h3>
                {docs.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-[#13315C] shrink-0" />
                      <span className="text-xs font-semibold text-slate-800 truncate">
                        {d.title}
                      </span>
                    </div>
                    {d.driveFileId ? (
                      <a
                        href={getDriveDownloadUrl(d.driveFileId)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#13315C] text-white text-xs font-bold shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Unduh</span>
                      </a>
                    ) : (
                      <span className="text-[11px] text-slate-400 shrink-0">
                        Segera hadir
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Formulir Online */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-[#13315C]">
                  Formulir Pendaftaran Online
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Lengkapi data calon peserta didik di bawah ini dengan benar.
                </p>
              </div>
              <PpdbFormClient />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
