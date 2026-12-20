import PageHeader from "@/components/PageHeader";
import { getSchoolProfile } from "@/lib/firestore-data";
import { DEFAULT_ORG_UNITS } from "@/lib/default-data";
import { getDriveImageUrl } from "@/lib/gdrive-urls";
import type { OrgUnit } from "@/lib/types";
import { UserCheck, Users } from "lucide-react";

export const dynamic = "force-dynamic";

function OrgCard({
  unit,
  variant = "default",
}: {
  unit: OrgUnit;
  variant?: "default" | "accent" | "compact";
}) {
  const bg =
    variant === "accent"
      ? "bg-amber-50 border-amber-300"
      : "bg-slate-50 border-slate-300";

  return (
    <div
      className={`rounded-2xl border p-3.5 sm:p-4 shadow-xs flex flex-col items-center text-center gap-2 ${bg}`}
    >
      {unit.photoDataUrl ? (
        <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white shadow-sm shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={unit.photoDataUrl}
            alt={unit.personName || unit.title}
            className="w-full h-full object-cover object-top"
          />
        </div>
      ) : (
        <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[#13315C] shrink-0">
          {unit.level === "bawah" ? (
            <Users className="w-5 h-5" />
          ) : (
            <UserCheck className="w-5 h-5" />
          )}
        </div>
      )}

      <div>
        <h3 className="font-bold text-slate-900 text-xs sm:text-sm leading-snug">
          {unit.title}
        </h3>
        {unit.personName && (
          <p className="text-[11px] font-bold text-[#1B6B50] mt-0.5">
            {unit.personName}
          </p>
        )}
      </div>

      {variant !== "compact" && unit.desc && (
        <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">
          {unit.desc}
        </p>
      )}
    </div>
  );
}

/** Baris cabang kiri atau kanan dari garis vertikal tengah sesuai coretan tangan */
function SpineBranchRow({
  side,
  unit,
  variant = "default",
}: {
  side: "left" | "right";
  unit: OrgUnit;
  variant?: "default" | "accent";
}) {
  return (
    <div className="w-full max-w-3xl grid grid-cols-1 md:grid-cols-[1fr_2px_1fr] items-center">
      {/* Kolom Kiri */}
      <div className="flex items-center justify-end">
        {side === "left" && (
          <div className="w-full flex items-center">
            <div className="flex-1">
              <OrgCard unit={unit} variant={variant} />
            </div>
            <div className="hidden md:block w-8 lg:w-12 h-0.5 bg-slate-400 shrink-0" />
          </div>
        )}
      </div>

      {/* Garis Vertikal Tengah */}
      <div className="hidden md:flex justify-center self-stretch">
        <div className="w-0.5 bg-slate-400 h-full min-h-[84px]" />
      </div>

      {/* Kolom Kanan */}
      <div className="flex items-center justify-start mt-3 md:mt-0">
        {side === "right" && (
          <div className="w-full flex items-center">
            <div className="hidden md:block w-8 lg:w-12 h-0.5 bg-slate-400 shrink-0" />
            <div className="flex-1">
              <OrgCard unit={unit} variant={variant} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default async function OrganisasiPage() {
  const profile = await getSchoolProfile();
  const units = profile.orgUnits?.length ? profile.orgUnits : DEFAULT_ORG_UNITS;

  const hasStructuredLevels = units.some((u) => Boolean(u.level));
  const activeUnits = hasStructuredLevels ? units : DEFAULT_ORG_UNITS;

  const komiteUnits = activeUnits.filter((u) => u.level === "komite");
  const stafUnits = activeUnits.filter((u) => u.level === "staf");
  const perpusUnits = activeUnits.filter((u) => u.level === "perpus");
  const waliUnits = activeUnits.filter((u) => u.level === "wali");
  const mapelUnits = activeUnits.filter((u) => u.level === "mapel");
  const bawahUnits = activeUnits.filter((u) => u.level === "bawah");

  const principalImg = profile.principalPhotoDriveId
    ? getDriveImageUrl(profile.principalPhotoDriveId)
    : "";

  // Gabungkan cabang bertingkat: Ketua Komite (kanan), Bendahara (kiri), Operator (kanan), Kepala Perpus (kiri)
  const staggeredBranches: {
    unit: OrgUnit;
    side: "left" | "right";
    variant: "default" | "accent";
  }[] = [
    ...komiteUnits.map((unit) => ({
      unit,
      side: "right" as const,
      variant: "accent" as const,
    })),
    ...stafUnits.map((unit, idx) => ({
      unit,
      side: idx % 2 === 0 ? ("left" as const) : ("right" as const),
      variant: "default" as const,
    })),
    ...perpusUnits.map((unit) => ({
      unit,
      side: "left" as const,
      variant: "default" as const,
    })),
  ];

  return (
    <div>
      <PageHeader
        title="Struktur Organisasi"
        subtitle={`Bagan tata kelola dan pembagian tugas pimpinan serta tenaga kependidikan ${profile.schoolName}.`}
        breadcrumbs={[
          { label: "Profil" },
          { label: "Struktur Organisasi" },
        ]}
      />

      <section className="w-full px-4 sm:px-6 lg:px-10 py-10">
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-10 shadow-xs">
          <div className="max-w-6xl mx-auto flex flex-col items-center">
            {/* 1. Kepala Sekolah (Puncak Tengah) */}
            <div className="px-6 py-5 rounded-2xl bg-[#13315C] text-white shadow-md w-full max-w-xs flex flex-col items-center text-center gap-3">
              <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-amber-300 bg-white/10 flex items-center justify-center">
                {principalImg ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={principalImg}
                    alt={profile.principalName}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <UserCheck className="w-9 h-9 text-amber-300" />
                )}
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  Kepala Sekolah
                </p>
                <p className="font-bold text-base sm:text-lg mt-0.5">
                  {profile.principalName}
                </p>
              </div>
            </div>

            {/* Garis vertikal dari Kepala Sekolah */}
            <div className="w-0.5 h-6 bg-slate-400" />

            {/* 2. Cabang Bertingkat: Ketua Komite (kanan) -> Bendahara (kiri) -> Operator (kanan) -> Kepala Perpus (kiri) */}
            <div className="w-full flex flex-col items-center space-y-3 md:space-y-0">
              {staggeredBranches.map((item) => (
                <SpineBranchRow
                  key={item.unit.id}
                  side={item.side}
                  unit={item.unit}
                  variant={item.variant}
                />
              ))}
            </div>

            {/* Garis vertikal menuju barisan Wali Kelas */}
            <div className="w-0.5 h-7 bg-slate-400" />

            {/* 3. Wali Kelas I - VI (Garis horizontal penuh dengan garis turun ke tiap kotak) */}
            {waliUnits.length > 0 && (
              <>
                <div className="w-full">
                  {/* Garis horizontal atas untuk 6 kolom */}
                  <div className="hidden lg:grid grid-cols-6">
                    {waliUnits.map((u, idx) => (
                      <div key={u.id} className="flex flex-col items-center">
                        <div className="w-full flex items-center">
                          <div
                            className={`h-0.5 flex-1 ${
                              idx === 0 ? "bg-transparent" : "bg-slate-400"
                            }`}
                          />
                          <div className="w-0.5 h-0.5 bg-slate-400" />
                          <div
                            className={`h-0.5 flex-1 ${
                              idx === waliUnits.length - 1
                                ? "bg-transparent"
                                : "bg-slate-400"
                            }`}
                          />
                        </div>
                        <div className="w-0.5 h-5 bg-slate-400" />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {waliUnits.map((unit) => (
                      <OrgCard key={unit.id} unit={unit} variant="compact" />
                    ))}
                  </div>
                </div>
                <div className="w-0.5 h-8 bg-slate-400" />
              </>
            )}

            {/* 4. Guru Mapel (kiri) & Guru Mapel PJOK (kanan) dengan garis cabang turun */}
            {mapelUnits.length > 0 && (
              <>
                <div className="w-full max-w-2xl">
                  <div className="hidden sm:grid grid-cols-2">
                    <div className="flex flex-col items-center">
                      <div className="w-full flex items-center">
                        <div className="flex-1" />
                        <div className="h-0.5 flex-1 bg-slate-400" />
                      </div>
                      <div className="w-0.5 h-5 bg-slate-400" />
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="w-full flex items-center">
                        <div className="h-0.5 flex-1 bg-slate-400" />
                        <div className="flex-1" />
                      </div>
                      <div className="w-0.5 h-5 bg-slate-400" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8">
                    {mapelUnits.map((unit) => (
                      <OrgCard key={unit.id} unit={unit} />
                    ))}
                  </div>
                </div>
                <div className="w-0.5 h-8 bg-slate-400" />
              </>
            )}

            {/* 5. Siswa-Siswi -> Penjaga Sekolah -> Masyarakat */}
            {bawahUnits.length > 0 && (
              <div className="w-full max-w-xs flex flex-col items-center">
                {bawahUnits.map((unit, idx) => (
                  <div key={unit.id} className="w-full flex flex-col items-center">
                    {idx > 0 && <div className="w-0.5 h-6 bg-slate-400" />}
                    <div className="w-full">
                      <OrgCard unit={unit} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
