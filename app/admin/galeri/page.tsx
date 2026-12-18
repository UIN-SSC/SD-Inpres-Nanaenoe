"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import AdminAuthGuard from "@/components/AdminAuthGuard";
import { compressImageToDataUrl } from "@/lib/image-upload";
import type { GalleryAlbum } from "@/lib/types";
import { Upload, Plus, Trash2, Loader2, X } from "lucide-react";

export default function AdminGaleriPage() {
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [processing, setProcessing] = useState(false);
  const [saving, setSaving] = useState(false);

  async function loadAlbums() {
    if (!db) return;
    const q = query(collection(db, "galleries"), orderBy("eventDate", "desc"));
    const snap = await getDocs(q);
    setAlbums(
      snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<GalleryAlbum, "id">),
      }))
    );
  }

  useEffect(() => {
    loadAlbums();
  }, []);

  async function handlePhotosSelect(e: ChangeEvent<HTMLInputElement>) {
    const fileList = e.target.files;
    if (!fileList?.length) return;
    setProcessing(true);
    try {
      const compressed: string[] = [];
      for (const file of Array.from(fileList).slice(0, 8)) {
        const dataUrl = await compressImageToDataUrl(file, 800, 0.78);
        compressed.push(dataUrl);
      }
      setPhotos((prev) => [...prev, ...compressed].slice(0, 8));
    } finally {
      setProcessing(false);
      e.target.value = "";
    }
  }

  async function handleAddAlbum(e: FormEvent) {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    try {
      await addDoc(collection(db, "galleries"), {
        title,
        eventDate,
        description,
        driveFolderId: "pc-upload",
        type: "photo",
        featured: true,
        photos,
      });
      setTitle("");
      setEventDate("");
      setDescription("");
      setPhotos([]);
      await loadAlbums();
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAlbum(id: string) {
    if (!db) return;
    await deleteDoc(doc(db, "galleries", id));
    setAlbums((prev) => prev.filter((a) => a.id !== id));
  }

  return (
    <AdminAuthGuard>
      <div className="space-y-8">
        {/* Form Buat Album & Upload Foto dari PC */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
          <div>
            <h1 className="text-xl font-extrabold text-[#13315C]">
              Tambah Album Galeri (Upload dari PC)
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Pilih hingga 8 foto kegiatan langsung dari komputer/HP Anda untuk
              ditampilkan di halaman Galeri.
            </p>
          </div>

          <form onSubmit={handleAddAlbum} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Judul Album Kegiatan *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Upacara Hari Pendidikan Nasional"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Tanggal Kegiatan *
                </label>
                <input
                  type="date"
                  required
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Deskripsi Singkat (Opsional)
              </label>
              <input
                type="text"
                placeholder="Keterangan singkat tentang kegiatan ini..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-2">
                Foto Kegiatan ({photos.length}/8 foto dipilih)
              </label>
              <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#13315C] text-white text-xs font-bold hover:bg-[#0F2444] transition-colors">
                {processing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4" />
                )}
                <span>
                  {processing ? "Memproses Foto..." : "Pilih Foto dari PC"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotosSelect}
                  disabled={processing}
                  className="hidden"
                />
              </label>

              {photos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                  {photos.map((src, idx) => (
                    <div
                      key={idx}
                      className="relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-200"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt={`Preview ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPhotos((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/70 text-white hover:bg-red-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={saving || photos.length === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B6B50] text-white font-bold text-sm hover:bg-[#14533e] disabled:opacity-60"
            >
              <Plus className="w-4 h-4" />
              <span>{saving ? "Menyimpan Album..." : "Simpan Album Galeri"}</span>
            </button>
          </form>
        </div>

        {/* Daftar Album Tersimpan */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-[#13315C]">
            Daftar Album Galeri di Firestore
          </h2>

          {albums.length === 0 ? (
            <p className="text-sm text-slate-500">
              Belum ada album tersimpan di Firestore.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {albums.map((album) => (
                <div
                  key={album.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-semibold text-sm text-slate-800">
                      {album.title}
                    </p>
                    <p className="text-xs text-slate-400">
                      {album.eventDate} • {album.photos?.length ?? 0} foto
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAlbum(album.id)}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                    title="Hapus Album"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminAuthGuard>
  );
}
