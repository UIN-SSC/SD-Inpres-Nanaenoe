"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import AdminAuthGuard from "@/components/AdminAuthGuard";
import type { GalleryAlbum } from "@/lib/types";
import { Upload, Plus, Trash2, CheckCircle2 } from "lucide-react";

export default function AdminGaleriPage() {
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [driveFolderId, setDriveFolderId] = useState("");
  const [type, setType] = useState<"photo" | "video">("photo");

  // Upload ke Drive
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetFolderId, setTargetFolderId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState("");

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

  async function handleAddAlbum(e: FormEvent) {
    e.preventDefault();
    if (!db) return;
    await addDoc(collection(db, "galleries"), {
      title,
      eventDate,
      driveFolderId,
      type,
      featured: true,
    });
    setTitle("");
    setEventDate("");
    setDriveFolderId("");
    await loadAlbums();
  }

  async function handleDeleteAlbum(id: string) {
    if (!db) return;
    await deleteDoc(doc(db, "galleries", id));
    setAlbums((prev) => prev.filter((a) => a.id !== id));
  }

  async function handleDriveUpload(e: FormEvent) {
    e.preventDefault();
    if (!selectedFile) return;
    setUploading(true);
    setUploadResult("");

    try {
      const token = await auth?.currentUser?.getIdToken();
      const formData = new FormData();
      formData.append("file", selectedFile);
      if (targetFolderId) {
        formData.append("folderId", targetFolderId);
      }

      const res = await fetch("/api/drive/upload", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setUploadResult(`Gagal: ${data.error ?? "Terjadi kesalahan"}`);
      } else {
        setUploadResult(`Berhasil diunggah! Drive File ID: ${data.file.id}`);
        setSelectedFile(null);
      }
    } catch {
      setUploadResult("Gagal menghubungi endpoint upload Google Drive.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <AdminAuthGuard>
      <div className="space-y-8">
        {/* Upload Media ke Google Drive */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <h1 className="text-xl font-extrabold text-[#13315C]">
            Unggah Foto / Dokumen ke Google Drive
          </h1>
          <p className="text-xs text-slate-500">
            Berkas diunggah langsung ke folder Google Drive resmi sekolah
            melalui endpoint terproteksi <code>/api/drive/upload</code>.
          </p>

          <form onSubmit={handleDriveUpload} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Pilih Berkas (Foto / PDF) *
                </label>
                <input
                  type="file"
                  required
                  onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                  className="w-full text-sm text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-slate-100 file:font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  ID Folder Drive Tujuan (Opsional)
                </label>
                <input
                  type="text"
                  value={targetFolderId}
                  onChange={(e) => setTargetFolderId(e.target.value)}
                  placeholder="Kosongkan untuk folder default"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            {uploadResult && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#1B6B50]" />
                <span>{uploadResult}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={uploading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#13315C] text-white font-bold text-sm hover:bg-[#0F2444] disabled:opacity-60"
            >
              <Upload className="w-4 h-4" />
              <span>{uploading ? "Mengunggah..." : "Unggah ke Drive"}</span>
            </button>
          </form>
        </div>

        {/* Tambah Album Galeri ke Firestore */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-[#13315C]">
            Tautkan Album Folder Google Drive
          </h2>
          <form onSubmit={handleAddAlbum} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="Judul Album"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="date"
              required
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Google Drive Folder ID"
              value={driveFolderId}
              onChange={(e) => setDriveFolderId(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <div className="flex gap-2">
              <select
                value={type}
                onChange={(e) => setType(e.target.value as "photo" | "video")}
                className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="photo">Foto</option>
                <option value="video">Video</option>
              </select>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#1B6B50] text-white font-bold text-sm inline-flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                <span>Simpan</span>
              </button>
            </div>
          </form>

          <div className="divide-y divide-slate-100 pt-2">
            {albums.map((album) => (
              <div
                key={album.id}
                className="py-3 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-semibold text-sm text-slate-800">
                    {album.title}
                  </p>
                  <p className="text-xs text-slate-400">
                    {album.eventDate} • Folder ID: {album.driveFolderId}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAlbum(album.id)}
                  className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminAuthGuard>
  );
}
