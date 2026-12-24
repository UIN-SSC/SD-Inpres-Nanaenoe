"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";

interface FloatingWhatsAppProps {
  whatsapp: string;
  schoolName: string;
}

export default function FloatingWhatsApp({
  whatsapp,
  schoolName,
}: FloatingWhatsAppProps) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || !whatsapp) return null;

  const cleanNumber = whatsapp.replace(/[^0-9]/g, "");
  const message = encodeURIComponent(
    `Halo Admin ${schoolName}, saya ingin bertanya mengenai informasi sekolah.`
  );

  return (
    <a
      href={`https://wa.me/${cleanNumber}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat WhatsApp Admin Sekolah"
      title="Chat WhatsApp Admin Sekolah"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#25D366] text-white font-bold text-xs sm:text-sm shadow-lg hover:bg-[#1ebe5d] hover:scale-105 transition-all"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="hidden sm:inline">Chat Admin WA</span>
    </a>
  );
}
