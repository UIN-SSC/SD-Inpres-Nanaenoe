import Link from "next/link";
import { Megaphone } from "lucide-react";
import type { Post } from "@/lib/types";

interface AnnouncementTickerProps {
  announcements: Post[];
  manualItems?: string[];
  mode?: "auto" | "manual" | "both";
}

interface TickerEntry {
  key: string;
  text: string;
  href?: string;
}

export default function AnnouncementTicker({
  announcements,
  manualItems = [],
  mode = "both",
}: AnnouncementTickerProps) {
  const cleanManual = manualItems
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  const autoEntries: TickerEntry[] = announcements.map((post) => ({
    key: `post-${post.id}`,
    text: post.title,
    href: `/berita/${post.slug}`,
  }));

  const manualEntries: TickerEntry[] = cleanManual.map((text, idx) => ({
    key: `manual-${idx}`,
    text,
  }));

  let entries: TickerEntry[] = [];
  if (mode === "manual") {
    entries = manualEntries;
  } else if (mode === "auto") {
    entries = autoEntries;
  } else {
    entries = [...manualEntries, ...autoEntries];
  }

  if (!entries.length) return null;

  const durationSeconds = Math.max(16, entries.length * 6);

  return (
    <div className="bg-[#1B365D] text-white border-y border-[#0F2444] overflow-hidden">
      <div className="w-full flex items-center h-11">
        <div className="shrink-0 h-full flex items-center gap-2 bg-[#4A89DC] text-white font-bold text-xs sm:text-sm px-4 sm:px-6 shadow-xs z-10">
          <span>Sekilas Info</span>
          <Megaphone className="w-4 h-4 text-rose-200" />
        </div>

        <div className="flex-1 overflow-hidden relative">
          <div
            className="animate-marquee flex items-center gap-12 whitespace-nowrap"
            style={{ animationDuration: `${durationSeconds}s` }}
          >
            {entries.map((item) =>
              item.href ? (
                <Link
                  key={item.key}
                  href={item.href}
                  className="text-xs sm:text-sm font-medium text-slate-100 hover:text-amber-300 hover:underline inline-flex items-center gap-2.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
                  <span>{item.text}</span>
                </Link>
              ) : (
                <span
                  key={item.key}
                  className="text-xs sm:text-sm font-medium text-slate-100 inline-flex items-center gap-2.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
                  <span>{item.text}</span>
                </span>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
