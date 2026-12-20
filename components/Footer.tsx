import Link from "next/link";
import {
  Clock,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Globe,
  Facebook,
  Youtube,
  Instagram,
} from "lucide-react";
import type { SchoolProfile } from "@/lib/types";

interface FooterProps {
  profile: SchoolProfile;
}

export default function Footer({ profile }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0F2444] text-slate-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Identitas Sekolah */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/logo-sekolah.webp"
                  alt={`Logo ${profile.schoolName}`}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h3 className="font-bold text-white text-lg">
                  {profile.schoolName}
                </h3>
                <p className="text-xs text-slate-400">
                  NPSN: {profile.npsn ?? "50301xxx"}
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              Mewujudkan peserta didik yang beriman, berakhlak mulia, cerdas,
              terampil, serta berwawasan budaya dan lingkungan.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={profile.facebookUrl || "https://www.facebook.com/"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="p-2 rounded-lg bg-white/10 hover:bg-amber-400 hover:text-slate-900 transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href={profile.instagramUrl || "https://www.instagram.com/"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="p-2 rounded-lg bg-white/10 hover:bg-amber-400 hover:text-slate-900 transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#"
                aria-label="YouTube"
                className="p-2 rounded-lg bg-white/10 hover:bg-amber-400 hover:text-slate-900 transition-colors"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <Link
                href="/"
                aria-label="Website"
                className="p-2 rounded-lg bg-white/10 hover:bg-amber-400 hover:text-slate-900 transition-colors"
              >
                <Globe className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Tautan Cepat */}
          <div>
            <h4 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">
              Navigasi Utama
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/profil/visi-misi" className="hover:text-amber-300 transition-colors">
                  Visi &amp; Misi
                </Link>
              </li>
              <li>
                <Link href="/profil/guru-staf" className="hover:text-amber-300 transition-colors">
                  Data Guru &amp; Staf
                </Link>
              </li>
              <li>
                <Link href="/akademik/kalender" className="hover:text-amber-300 transition-colors">
                  Kalender Akademik
                </Link>
              </li>
              <li>
                <Link href="/berita" className="hover:text-amber-300 transition-colors">
                  Berita &amp; Pengumuman
                </Link>
              </li>
              <li>
                <Link href="/galeri" className="hover:text-amber-300 transition-colors">
                  Galeri Kegiatan
                </Link>
              </li>
              <li>
                <Link href="/ppdb" className="hover:text-amber-300 transition-colors font-semibold text-amber-300">
                  Pendaftaran PPDB Online
                </Link>
              </li>
              <li>
                <a
                  href="https://sp.datadik.kemendikdasmen.go.id/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-amber-300 transition-colors"
                >
                  Manajemen Dapodik (Kemendikdasmen) ↗
                </a>
              </li>
            </ul>
          </div>

          {/* Kontak & Jam Operasional */}
          <div>
            <h4 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">
              Kontak &amp; Layanan
            </h4>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <span>{profile.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-300 shrink-0" />
                <a
                  href={`https://wa.me/${profile.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-amber-300 transition-colors"
                >
                  +{profile.whatsapp} (WhatsApp Admin)
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-amber-300 shrink-0" />
                <a
                  href={`mailto:${profile.email}`}
                  className="hover:text-amber-300 transition-colors"
                >
                  {profile.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <span>{profile.operatingHours ?? "Senin – Sabtu, 07.00 – 13.00 WITA"}</span>
              </li>
            </ul>
          </div>

          {/* Peta Lokasi */}
          <div>
            <h4 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">
              Lokasi Sekolah
            </h4>
            <div className="rounded-xl overflow-hidden border border-white/15 bg-slate-800 h-40">
              <iframe
                title={`Peta Lokasi ${profile.schoolName}`}
                src={
                  profile.mapsEmbedUrl ??
                  "https://www.google.com/maps?q=-9.2938386,124.9910543&z=17&output=embed"
                }
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <Link
              href="/kontak"
              className="inline-block mt-2.5 text-xs font-semibold text-amber-300 hover:underline"
            >
              Kirim Pesan atau Lihat Peta Lengkap →
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 px-4 text-center text-xs text-slate-400">
        © {year} {profile.schoolName} (sdinpresnanaenoe.sch.id). Hak Cipta Dilindungi.
      </div>
    </footer>
  );
}
