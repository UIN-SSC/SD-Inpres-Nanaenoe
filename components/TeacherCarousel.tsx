"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, GraduationCap, UserCheck } from "lucide-react";
import { getDriveImageUrl } from "@/lib/gdrive-urls";
import type { Teacher } from "@/lib/types";

interface TeacherCarouselProps {
  teachers: Teacher[];
}

export default function TeacherCarousel({ teachers }: TeacherCarouselProps) {
  const [startIndex, setStartIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const total = teachers.length;
  const visibleCount = Math.min(5, total);

  useEffect(() => {
    if (total <= 5 || isPaused) return;

    const timer = setInterval(() => {
      setStartIndex((prev) => (prev + 1) % total);
    }, 10000);

    return () => clearInterval(timer);
  }, [total, isPaused]);

  if (total === 0) return null;

  const visibleTeachers: Teacher[] = [];
  for (let i = 0; i < visibleCount; i++) {
    visibleTeachers.push(teachers[(startIndex + i) % total]);
  }

  function handlePrev() {
    setStartIndex((prev) => (prev - 1 + total) % total);
  }

  function handleNext() {
    setStartIndex((prev) => (prev + 1) % total);
  }

  return (
    <div
      className="mt-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#1B6B50]">
            Tenaga Pendidik &amp; Kependidikan
          </span>
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#13315C] mt-0.5">
            Dewan Guru &amp; Staf
          </h3>
        </div>

        <div className="flex items-center gap-3">
          {total > 5 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Geser ke kiri"
                className="p-2 rounded-xl border border-slate-200 text-[#13315C] hover:bg-slate-100 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Geser ke kanan"
                className="p-2 rounded-xl border border-slate-200 text-[#13315C] hover:bg-slate-100 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          <Link
            href="/profil/guru-staf"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#13315C] hover:text-[#1B6B50] transition-colors"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Baris 5 Kartu Tenaga Pendidik */}
      <div className="overflow-hidden">
        <div
          key={startIndex}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 teacher-slide-left"
        >
          {visibleTeachers.map((teacher, idx) => {
            const photoUrl = teacher.photoDriveId
              ? getDriveImageUrl(teacher.photoDriveId)
              : "";

            return (
              <div
                key={`${teacher.id}-${startIndex}-${idx}`}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 pt-5 pb-4 px-3 hover:shadow-md hover:border-[#13315C]/30 transition-all flex flex-col items-center"
              >
                <div className="w-28 h-32 sm:w-32 sm:h-36 rounded-2xl overflow-hidden bg-gradient-to-br from-[#13315C]/10 to-[#1B6B50]/15 border-2 border-amber-300/60 shadow-sm flex items-center justify-center shrink-0">
                  {photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photoUrl}
                      alt={teacher.name}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-white shadow-xs flex items-center justify-center text-[#13315C]">
                      <UserCheck className="w-7 h-7" />
                    </div>
                  )}
                </div>

                <div className="pt-3.5 text-center flex-1 flex flex-col justify-center w-full">
                  <span className="inline-flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#1B6B50] bg-emerald-50 px-2 py-0.5 rounded-full mx-auto mb-1.5">
                    <GraduationCap className="w-3 h-3" />
                    <span className="truncate max-w-[120px]">
                      {teacher.classAssigned}
                    </span>
                  </span>
                  <h4 className="font-bold text-slate-900 text-xs sm:text-sm leading-snug line-clamp-2">
                    {teacher.name}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                    {teacher.role}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Indikator Geser */}
      {total > 5 && (
        <div className="flex items-center justify-center gap-1.5 mt-5">
          {teachers.map((t, i) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setStartIndex(i)}
              aria-label={`Tampilkan mulai dari ${t.name}`}
              className={`h-1.5 rounded-full transition-all ${
                i === startIndex
                  ? "w-6 bg-[#13315C]"
                  : "w-1.5 bg-slate-300 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
