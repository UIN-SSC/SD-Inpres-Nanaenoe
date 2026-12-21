"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { HeroSlideItem } from "@/lib/types";

interface HeroSliderProps {
  slides: HeroSlideItem[];
  schoolName: string;
  accreditation: string;
}

export default function HeroSlider({
  slides,
  schoolName,
  accreditation,
}: HeroSliderProps) {
  const activeSlides: HeroSlideItem[] =
    slides.length > 0 ? slides : [{ src: "/images/hero-sekolah.jpg" }];
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
    }, 10000);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  function handlePrev() {
    setCurrentIndex(
      (prev) => (prev - 1 + activeSlides.length) % activeSlides.length
    );
  }

  function handleNext() {
    setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
  }

  const currentSlide = activeSlides[currentIndex];

  return (
    <section className="relative overflow-hidden bg-slate-900 min-h-[380px] sm:min-h-[480px] lg:min-h-[540px] flex items-end">
      {/* Track Slider (Transisi geser kanan ke kiri tiap 10 detik, tanpa overlay gelap) */}
      <div
        className="absolute inset-0 flex transition-transform duration-700 ease-in-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {activeSlides.map((slide, idx) => (
          <div key={idx} className="flex-none w-full h-full relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.src}
              alt={slide.title || `${schoolName} Slide ${idx + 1}`}
              className="w-full h-full object-cover object-center"
            />
          </div>
        ))}
      </div>

      {/* Tombol Navigasi Kiri / Kanan */}
      {activeSlides.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Slide sebelumnya"
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/35 text-white hover:bg-black/60 backdrop-blur-xs transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Slide berikutnya"
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/35 text-white hover:bg-black/60 backdrop-blur-xs transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Judul Kegiatan Slide + Tombol Pintas PPDB & Profil di Bawah */}
      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-10 py-6 sm:py-8 space-y-3">
        {currentSlide?.title && (
          <div className="inline-block px-4 py-2 rounded-xl bg-black/55 backdrop-blur-xs text-white text-xs sm:text-sm font-bold shadow-md">
            {currentSlide.title}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/ppdb"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 text-slate-950 font-bold text-sm hover:bg-amber-300 shadow-lg transition-all"
            >
              <span>Info &amp; Daftar PPDB</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/profil/visi-misi"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#13315C]/85 text-white font-semibold text-sm hover:bg-[#13315C] shadow-lg backdrop-blur-xs transition-all"
            >
              <span>Profil Sekolah</span>
            </Link>
            <span className="px-3.5 py-2 rounded-xl bg-[#1B6B50]/90 text-white text-xs font-bold shadow-md">
              Akreditasi {accreditation}
            </span>
          </div>

          {activeSlides.length > 1 && (
            <div className="flex items-center gap-2 bg-black/35 px-3 py-1.5 rounded-full backdrop-blur-xs">
              {activeSlides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === currentIndex
                      ? "w-6 bg-amber-400"
                      : "w-2 bg-white/60 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
