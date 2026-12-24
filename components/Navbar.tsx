"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  GraduationCap,
  Menu,
  X,
  Phone,
  ShieldCheck,
  Facebook,
  Instagram,
} from "lucide-react";

interface NavbarProps {
  schoolName: string;
  whatsapp: string;
  facebookUrl?: string;
  instagramUrl?: string;
}

const PROFIL_LINKS = [
  { label: "Sejarah Sekolah", href: "/profil/sejarah" },
  { label: "Visi & Misi", href: "/profil/visi-misi" },
  { label: "Struktur Organisasi", href: "/profil/organisasi" },
  { label: "Data Guru & Staf", href: "/profil/guru-staf" },
  { label: "Sarana & Prasarana", href: "/profil/sarana" },
];

const AKADEMIK_LINKS = [
  { label: "Kurikulum", href: "/akademik/kurikulum" },
  { label: "Kalender Akademik", href: "/akademik/kalender" },
  { label: "Ekstrakurikuler", href: "/akademik/ekstrakurikuler" },
  { label: "Prestasi Siswa", href: "/akademik/prestasi" },
  { label: "Tata Tertib & Jam Belajar", href: "/akademik/tata-tertib" },
  { label: "Pusat Unduhan & Formulir", href: "/akademik/unduhan" },
];

export default function Navbar({
  schoolName,
  whatsapp,
  facebookUrl,
  instagramUrl,
}: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"profil" | "akademik" | null>(null);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
      {/* Top Info Bar */}
      <div className="bg-[#13315C] text-white text-xs py-1.5 px-4">
        <div className="w-full px-2 sm:px-4 lg:px-6 flex flex-wrap items-center justify-center sm:justify-between gap-2 text-center sm:text-left">
          <p className="font-medium tracking-wide">
            Portal Informasi Resmi &amp; PPDB Online {schoolName}
          </p>
          <div className="flex items-center gap-4">
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Layanan Admin</span>
            </a>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-slate-200 hover:text-amber-300 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Portal Admin</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="w-full px-4 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-sekolah.webp"
              alt={`Logo ${schoolName}`}
              className="w-10 h-10 object-contain group-hover:scale-105 transition-transform"
            />
            <div>
              <span className="block font-bold text-base sm:text-lg text-[#13315C] leading-tight">
                {schoolName}
              </span>
              <span className="block text-[11px] font-medium text-slate-500">
                Cerdas • Berkarakter • Berbudaya
              </span>
            </div>
          </Link>

          {/* Desktop Menu */}
          <nav className="hidden lg:flex items-center gap-1">
            <Link
              href="/"
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                pathname === "/"
                  ? "text-[#13315C] bg-slate-100"
                  : "text-slate-700 hover:text-[#13315C] hover:bg-slate-50"
              }`}
            >
              Beranda
            </Link>

            {/* Profil Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown("profil")}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown(openDropdown === "profil" ? null : "profil")
                }
                className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isActive("/profil")
                    ? "text-[#13315C] bg-slate-100"
                    : "text-slate-700 hover:text-[#13315C] hover:bg-slate-50"
                }`}
              >
                <span>Profil</span>
                <ChevronDown className="w-4 h-4" />
              </button>
              {openDropdown === "profil" && (
                <div className="absolute left-0 top-full pt-1 w-56 z-50">
                  <div className="bg-white rounded-xl shadow-lg border border-slate-200 py-2">
                    {PROFIL_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenDropdown(null)}
                        className={`block px-4 py-2 text-sm transition-colors ${
                          pathname === item.href
                            ? "bg-[#13315C]/10 text-[#13315C] font-semibold"
                            : "text-slate-700 hover:bg-slate-50 hover:text-[#13315C]"
                        }`}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Akademik Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown("akademik")}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown(openDropdown === "akademik" ? null : "akademik")
                }
                className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isActive("/akademik")
                    ? "text-[#13315C] bg-slate-100"
                    : "text-slate-700 hover:text-[#13315C] hover:bg-slate-50"
                }`}
              >
                <span>Akademik</span>
                <ChevronDown className="w-4 h-4" />
              </button>
              {openDropdown === "akademik" && (
                <div className="absolute left-0 top-full pt-1 w-56 z-50">
                  <div className="bg-white rounded-xl shadow-lg border border-slate-200 py-2">
                    {AKADEMIK_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenDropdown(null)}
                        className={`block px-4 py-2 text-sm transition-colors ${
                          pathname === item.href
                            ? "bg-[#13315C]/10 text-[#13315C] font-semibold"
                            : "text-slate-700 hover:bg-slate-50 hover:text-[#13315C]"
                        }`}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/berita"
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                isActive("/berita")
                  ? "text-[#13315C] bg-slate-100"
                  : "text-slate-700 hover:text-[#13315C] hover:bg-slate-50"
              }`}
            >
              Berita &amp; Kegiatan
            </Link>

            <Link
              href="/galeri"
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                isActive("/galeri")
                  ? "text-[#13315C] bg-slate-100"
                  : "text-slate-700 hover:text-[#13315C] hover:bg-slate-50"
              }`}
            >
              Galeri
            </Link>

            <Link
              href="/kontak"
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                isActive("/kontak")
                  ? "text-[#13315C] bg-slate-100"
                  : "text-slate-700 hover:text-[#13315C] hover:bg-slate-50"
              }`}
            >
              Kontak
            </Link>

            <Link
              href="/ppdb"
              className="ml-2 px-4 py-2 rounded-lg text-sm font-bold bg-[#1B6B50] text-white hover:bg-[#14533e] shadow-xs transition-colors"
            >
              Info PPDB
            </Link>

            {/* Ikon Facebook & Instagram di Pojok Kanan Atas */}
            <div className="ml-2 pl-2 border-l border-slate-200 flex items-center gap-1.5">
              <a
                href={facebookUrl || "https://www.facebook.com/"}
                target="_blank"
                rel="noopener noreferrer"
                title="Facebook SD Inpres Nanaenoe"
                aria-label="Facebook"
                className="p-2 rounded-lg text-blue-600 bg-blue-50 hover:bg-blue-600 hover:text-white transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href={instagramUrl || "https://www.instagram.com/"}
                target="_blank"
                rel="noopener noreferrer"
                title="Instagram SD Inpres Nanaenoe"
                aria-label="Instagram"
                className="p-2 rounded-lg text-pink-600 bg-pink-50 hover:bg-pink-600 hover:text-white transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </nav>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 max-h-[calc(100vh-5.5rem)] overflow-y-auto pb-6">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded-lg font-semibold text-slate-800 hover:bg-slate-100"
          >
            Beranda
          </Link>

          <div>
            <p className="px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-400">
              Profil
            </p>
            <div className="pl-3 space-y-1">
              {PROFIL_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-1.5 rounded-lg text-sm text-slate-700 hover:bg-slate-100"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-400">
              Akademik
            </p>
            <div className="pl-3 space-y-1">
              {AKADEMIK_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-1.5 rounded-lg text-sm text-slate-700 hover:bg-slate-100"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <Link
            href="/berita"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded-lg font-semibold text-slate-800 hover:bg-slate-100"
          >
            Berita &amp; Kegiatan
          </Link>
          <Link
            href="/galeri"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded-lg font-semibold text-slate-800 hover:bg-slate-100"
          >
            Galeri
          </Link>
          <Link
            href="/kontak"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded-lg font-semibold text-slate-800 hover:bg-slate-100"
          >
            Kontak
          </Link>
          <Link
            href="/ppdb"
            onClick={() => setMobileOpen(false)}
            className="block text-center px-4 py-3 rounded-xl font-bold bg-[#1B6B50] text-white"
          >
            Pendaftaran PPDB Online
          </Link>

          <div className="pt-2 flex items-center justify-center gap-3 border-t border-slate-100">
            <a
              href={facebookUrl || "https://www.facebook.com/"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-blue-700 bg-blue-50"
            >
              <Facebook className="w-4 h-4" />
              <span>Facebook</span>
            </a>
            <a
              href={instagramUrl || "https://www.instagram.com/"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-pink-700 bg-pink-50"
            >
              <Instagram className="w-4 h-4" />
              <span>Instagram</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
