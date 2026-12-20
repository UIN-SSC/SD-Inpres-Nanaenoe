"use client";

import { useEffect, useState } from "react";
import { Image as ImageIcon, Film, ExternalLink, X, Loader2 } from "lucide-react";
import type { DriveFileItem, GalleryAlbum } from "@/lib/types";
import { DEFAULT_DRIVE_DEMO_FILES } from "@/lib/default-data";

interface DriveGalleryGridProps {
  albums: GalleryAlbum[];
}

export default function DriveGalleryGrid({ albums }: DriveGalleryGridProps) {
  const [activeCategory, setActiveCategory] = useState<string>("Semua");
  const categories = [
    "Semua",
    ...Array.from(
      new Set(albums.map((a) => a.category || "Kegiatan Sekolah"))
    ),
  ];

  const filteredAlbums =
    activeCategory === "Semua"
      ? albums
      : albums.filter(
          (a) => (a.category || "Kegiatan Sekolah") === activeCategory
        );

  const [selectedAlbum, setSelectedAlbum] = useState<GalleryAlbum | null>(
    albums[0] ?? null
  );
  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeFile, setActiveFile] = useState<DriveFileItem | null>(null);

  function handleCategoryChange(cat: string) {
    setActiveCategory(cat);
    const nextList =
      cat === "Semua"
        ? albums
        : albums.filter((a) => (a.category || "Kegiatan Sekolah") === cat);
    setSelectedAlbum(nextList[0] ?? null);
  }

  useEffect(() => {
    if (!selectedAlbum) return;

    if (selectedAlbum.photos && selectedAlbum.photos.length > 0) {
      setFiles(
        selectedAlbum.photos.map((dataUrl, idx) => ({
          id: `pc-${idx}`,
          name: `${selectedAlbum.title} - Foto ${idx + 1}`,
          mimeType: "image/jpeg",
          thumbnailLink: dataUrl,
        }))
      );
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function loadFiles() {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/drive/list?folderId=${encodeURIComponent(selectedAlbum!.driveFolderId)}`
        );
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        if (!cancelled) {
          setFiles(
            Array.isArray(data.files) && data.files.length > 0
              ? data.files
              : DEFAULT_DRIVE_DEMO_FILES
          );
        }
      } catch {
        if (!cancelled) {
          setFiles(DEFAULT_DRIVE_DEMO_FILES);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadFiles();
    return () => {
      cancelled = true;
    };
  }, [selectedAlbum]);

  return (
    <div className="space-y-8">
      {/* Filter Kategori Galeri */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => handleCategoryChange(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeCategory === cat
                ? "bg-[#1B6B50] text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Album Selector Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filteredAlbums.map((album) => {
          const isSelected = selectedAlbum?.id === album.id;
          return (
            <button
              key={album.id}
              type="button"
              onClick={() => setSelectedAlbum(album)}
              className={`text-left p-5 rounded-2xl border transition-all ${
                isSelected
                  ? "bg-[#13315C] text-white border-[#13315C] shadow-md"
                  : "bg-white text-slate-800 border-slate-200 hover:border-[#13315C]/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                    isSelected
                      ? "bg-amber-400 text-slate-950"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {album.type === "video" ? (
                    <Film className="w-3.5 h-3.5" />
                  ) : (
                    <ImageIcon className="w-3.5 h-3.5" />
                  )}
                  {album.category || (album.type === "video" ? "Video" : "Album Foto")}
                </span>
                <span
                  className={`text-xs ${
                    isSelected ? "text-slate-300" : "text-slate-400"
                  }`}
                >
                  {album.eventDate}
                </span>
              </div>
              <h3 className="font-bold text-base leading-snug">{album.title}</h3>
              {album.description && (
                <p
                  className={`mt-1.5 text-xs line-clamp-2 ${
                    isSelected ? "text-slate-200" : "text-slate-500"
                  }`}
                >
                  {album.description}
                </p>
              )}
            </button>
          );
        })}
      </div>

      {/* Files Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Memuat dokumentasi dari Google Drive...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {files.map((file) => {
            const isDemo = file.id.startsWith("demo-");
            const imgSrc = file.thumbnailLink
              ? file.thumbnailLink
              : isDemo
              ? ""
              : `https://lh3.googleusercontent.com/d/${file.id}`;

            return (
              <div
                key={file.id}
                onClick={() => setActiveFile(file)}
                className="group cursor-pointer bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all"
              >
                <div className="aspect-[4/3] bg-gradient-to-br from-slate-100 to-slate-200 relative overflow-hidden flex items-center justify-center">
                  {imgSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imgSrc}
                      alt={file.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center p-4 text-center text-slate-500">
                      <ImageIcon className="w-10 h-10 mb-2 text-[#13315C]/40" />
                      <span className="text-xs font-medium text-slate-600">
                        Pratinjau Media Drive
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-3.5">
                  <p className="text-sm font-semibold text-slate-800 truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {selectedAlbum?.title}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      {activeFile && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setActiveFile(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
              <h4 className="font-bold text-slate-800 truncate pr-4">
                {activeFile.name}
              </h4>
              <button
                type="button"
                onClick={() => setActiveFile(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 bg-slate-50 flex flex-col items-center justify-center min-h-[280px]">
              {activeFile.id.startsWith("demo-") ? (
                <div className="text-center space-y-2 text-slate-600">
                  <ImageIcon className="w-14 h-14 mx-auto text-[#13315C]/40" />
                  <p className="font-semibold">{activeFile.name}</p>
                  <p className="text-xs text-slate-500 max-w-md">
                    Ini adalah pratinjau contoh. Hubungkan kredensial Google Drive API
                    di <code>.env.local</code> untuk menampilkan foto asli dari
                    folder Google Drive sekolah.
                  </p>
                </div>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={
                    activeFile.thumbnailLink ??
                    `https://lh3.googleusercontent.com/d/${activeFile.id}`
                  }
                  alt={activeFile.name}
                  className="max-h-[65vh] w-auto rounded-lg object-contain"
                />
              )}
            </div>
            {activeFile.webViewLink && (
              <div className="px-5 py-3 border-t border-slate-200 flex justify-end">
                <a
                  href={activeFile.webViewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#13315C] hover:underline"
                >
                  <span>Buka di Google Drive</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
