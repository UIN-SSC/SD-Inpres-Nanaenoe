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
      ? "bg-amber-50 border-amber-200"
      : "bg-slate-50 border-slate-200";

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
            {/* 1. Kepala Sekolah + Ketua Komite (cabang samping) */}
            <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div className="hidden md:block" />

              <div className="flex flex-col items-center">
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
              </div>

              {/* Ketua Komite di kanan */}
              <div className="flex flex-col md:flex-row items-center gap-2">
                <div className="hidden md:block w-8 h-0.5 bg-slate-300 shrink-0" />
                <div className="w-full max-w-xs space-y-2">
                  {komiteUnits.map((unit) => (
                    <OrgCard key={unit.id} unit={unit} variant="accent" />
                  ))}
                </div>
              </div>
            </div>

            {/* Garis vertikal utama */}
            <div className="w-0.5 h-8 bg-slate-300" />

            {/* 2. Bendahara & Operator */}
            {stafUnits.length > 0 && (
              <>
                <div className="w-full max-w-2xl">
                  <div className="hidden sm:block h-0.5 bg-slate-300 mx-auto w-1/2" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8 mt-0 sm:mt-3">
                    {stafUnits.map((unit) => (
                      <OrgCard key={unit.id} unit={unit} />
                    ))}
                  </div>
                </div>
                <div className="w-0.5 h-8 bg-slate-300" />
              </>
            )}

            {/* 3. Kepala Perpus */}
            {perpusUnits.length > 0 && (
              <>
                <div className="w-full max-w-xs">
                  {perpusUnits.map((unit) => (
                    <OrgCard key={unit.id} unit={unit} />
                  ))}
                </div>
                <div className="w-0.5 h-8 bg-slate-300" />
              </>
            )}

            {/* 4. Wali Kelas I - VI */}
            {waliUnits.length > 0 && (
              <>
                <div className="w-full">
                  <div className="hidden lg:block h-0.5 bg-slate-300 mx-auto w-5/6" />
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-0 lg:mt-3">
                    {waliUnits.map((unit) => (
                      <OrgCard key={unit.id} unit={unit} variant="compact" />
                    ))}
                  </div>
                </div>
                <div className="w-0.5 h-8 bg-slate-300" />
              </>
            )}

            {/* 5. Guru Mapel & Guru Mapel PJOK */}
            {mapelUnits.length > 0 && (
              <>
                <div className="w-full max-w-2xl">
                  <div className="hidden sm:block h-0.5 bg-slate-300 mx-auto w-1/2" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8 mt-0 sm:mt-3">
                    {mapelUnits.map((unit) => (
                      <OrgCard key={unit.id} unit={unit} />
                    ))}
                  </div>
                </div>
                <div className="w-0.5 h-8 bg-slate-300" />
              </>
            )}

            {/* 6. Siswa-Siswi -> Penjaga Sekolah -> Masyarakat */}
            {bawahUnits.length > 0 && (
              <div className="w-full max-w-xs flex flex-col items-center">
                {bawahUnits.map((unit, idx) => (
                  <div key={unit.id} className="w-full flex flex-col items-center">
                    {idx > 0 && <div className="w-0.5 h-5 bg-slate-300" />}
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
