import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import { getSchoolProfile } from "@/lib/firestore-data";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: {
    default: "SD Inpres Nanaenoe — Website Resmi Sekolah Dasar",
    template: "%s | SD Inpres Nanaenoe",
  },
  description:
    "Website resmi SD Inpres Nanaenoe. Informasi profil sekolah, kurikulum, kalender akademik, berita kegiatan, galeri, dan Penerimaan Peserta Didik Baru (PPDB).",
  metadataBase: new URL("https://sdinpresnanaenoe.sch.id"),
  icons: {
    icon: "/images/logo-sekolah.webp",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const profile = await getSchoolProfile();

  return (
    <html lang="id" className={plusJakarta.variable}>
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased">
        <Navbar
          schoolName={profile.schoolName}
          whatsapp={profile.whatsapp}
          facebookUrl={profile.facebookUrl}
          instagramUrl={profile.instagramUrl}
        />
        <main className="flex-1">{children}</main>
        <Footer profile={profile} />
        <FloatingWhatsApp
          whatsapp={profile.whatsapp}
          schoolName={profile.schoolName}
        />
      </body>
    </html>
  );
}
