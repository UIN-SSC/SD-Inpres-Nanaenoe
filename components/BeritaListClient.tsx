"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Calendar, Search } from "lucide-react";
import type { Post, PostCategory } from "@/lib/types";
import { getDriveImageUrl } from "@/lib/gdrive-urls";

interface BeritaListClientProps {
  posts: Post[];
}

const CATEGORIES: { value: "semua" | PostCategory; label: string }[] = [
  { value: "semua", label: "Semua" },
  { value: "pengumuman", label: "Pengumuman" },
  { value: "kegiatan", label: "Kegiatan" },
  { value: "artikel", label: "Artikel" },
];

export default function BeritaListClient({ posts }: BeritaListClientProps) {
  const [filter, setFilter] = useState<"semua" | PostCategory>("semua");
  const [query, setQuery] = useState("");

  const filtered = posts.filter((post) => {
    const matchesCat = filter === "semua" || post.category === filter;
    const matchesQuery =
      !query.trim() ||
      post.title.toLowerCase().includes(query.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(query.toLowerCase());
    return matchesCat && matchesQuery;
  });

  return (
    <div className="space-y-8">
      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setFilter(cat.value)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                filter === cat.value
                  ? "bg-[#13315C] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari berita atau pengumuman..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#13315C]/20"
          />
        </div>
      </div>

      {/* Posts Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 text-slate-500">
          Tidak ada berita yang sesuai dengan pencarian Anda.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((post) => {
            const coverUrl = post.coverDriveId
              ? getDriveImageUrl(post.coverDriveId)
              : "";
            const badgeColor =
              post.category === "pengumuman"
                ? "bg-amber-100 text-amber-800"
                : post.category === "kegiatan"
                ? "bg-emerald-100 text-emerald-800"
                : "bg-blue-100 text-blue-800";

            return (
              <article
                key={post.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
              >
                <div className="aspect-[16/10] bg-gradient-to-br from-[#13315C]/10 to-[#1B6B50]/15 flex items-center justify-center overflow-hidden">
                  {coverUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={coverUrl}
                      alt={post.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <BookOpen className="w-10 h-10 text-[#13315C]/30" />
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full ${badgeColor}`}
                    >
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(post.publishedAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <h2 className="font-bold text-slate-900 text-lg leading-snug mb-2">
                    <Link
                      href={`/berita/${post.slug}`}
                      className="hover:text-[#13315C]"
                    >
                      {post.title}
                    </Link>
                  </h2>
                  <p className="text-sm text-slate-600 line-clamp-3 flex-1 leading-relaxed">
                    {post.excerpt}
                  </p>
                  <Link
                    href={`/berita/${post.slug}`}
                    className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#1B6B50] hover:underline"
                  >
                    <span>Baca Artikel</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
