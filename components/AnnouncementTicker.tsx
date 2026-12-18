import Link from "next/link";
import { Megaphone } from "lucide-react";
import type { Post } from "@/lib/types";

interface AnnouncementTickerProps {
  announcements: Post[];
}

export default function AnnouncementTicker({
  announcements,
}: AnnouncementTickerProps) {
  if (!announcements.length) return null;

  return (
    <div className="bg-amber-50 border-y border-amber-200 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center h-11">
        <div className="shrink-0 flex items-center gap-2 bg-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider px-3 py-1.5 rounded-md mr-4 shadow-xs">
          <Megaphone className="w-3.5 h-3.5" />
          <span>Pengumuman</span>
        </div>

        <div className="flex-1 overflow-hidden relative">
          <div className="animate-marquee flex items-center gap-10 whitespace-nowrap">
            {[...announcements, ...announcements].map((item, idx) => (
              <Link
                key={`${item.id}-${idx}`}
                href={`/berita/${item.slug}`}
                className="text-sm font-medium text-slate-800 hover:text-[#13315C] hover:underline inline-flex items-center gap-2"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
                <span>{item.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
