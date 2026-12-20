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
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import AdminAuthGuard from "@/components/AdminAuthGuard";
import { compressImageToDataUrl } from "@/lib/image-upload";
import type { GalleryAlbum } from "@/lib/types";
import {
  Upload,
  Plus,
  Trash2,
  Loader2,
  X,
  CheckCircle2,
  FolderOpen,
  Edit3,
} from "lucide-react";

const GALLERY_CATEGORIES = [
  "Kegiatan Sekolah",
  "Pembelajaran & Kelas",
  "Pramuka",
  "Olahraga",
  "Seni & Budaya",
  "Lainnya",
];

export default function AdminGaleriPage() {
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Kegiatan Sekolah");
  const [eventDate, setEventDate] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [processing, setProcessing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Opsional: Tautan Folder & Upload Google Drive
  const [driveTitle, setDriveTitle] = useState("");
  const [driveDate, setDriveDate] = useState("");
  const [driveFolderId, setDriveFolderId] = useState("");
  const [driveType, setDriveType] = useState<"photo" | "video">("photo");
  const [driveFile, setDriveFile] = useState<File | null>(null);
  const [uploadingDrive, setUploadingDrive] = useState(false);
  const [driveMsg, setDriveMsg] = useState("");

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

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setCategory("Kegiatan Sekolah");
    setEventDate("");
    setDescription("");
    setPhotos([]);
  }

  function startEditAlbum(album: GalleryAlbum) {
    setEditingId(album.id);
    setTitle(album.title);
    setCategory(album.category || "Kegiatan Sekolah");
    setEventDate(album.eventDate);
    setDescription(album.description || "");
    setPhotos(album.photos || []);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleAddAlbum(e: FormEvent) {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    try {
      if (editingId) {
        await updateDoc(doc(db, "galleries", editingId), {
          title,
          category,
          eventDate,
          description,
          photos,
        });
      } else {
        await addDoc(collection(db, "galleries"), {
          title,
          category,
          eventDate,
          description,
          driveFolderId: "pc-upload",
          type: "photo",
          featured: true,
          photos,
        });
      }
      resetForm();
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

  async function handleAddDriveAlbum(e: FormEvent) {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    try {
      await addDoc(collection(db, "galleries"), {
        title: driveTitle,
        category,
        eventDate: driveDate,
        driveFolderId,
        type: driveType,
        featured: true,
      });
      setDriveTitle("");
      setDriveDate("");
      setDriveFolderId("");
      await loadAlbums();
    } finally {
      setSaving(false);
    }
  }

  async function handleDriveUpload(e: FormEvent) {
    e.preventDefault();
    if (!driveFile) return;
    setUploadingDrive(true);
    setDriveMsg("");
    try {
      const token = await auth?.currentUser?.getIdToken();
      const formData = new FormData();
      formData.append("file", driveFile);
      if (driveFolderId) {
        formData.append("folderId", driveFolderId);
      }

      const res = await fetch("/api/drive/upload", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setDriveMsg(`Gagal: ${data.error ?? "Terjadi kesalahan"}`);
      } else {
        setDriveMsg(`Berhasil diunggah ke Drive! File ID: ${data.file.id}`);
        setDriveFile(null);
      }
    } catch {
      setDriveMsg("Gagal menghubungi endpoint Google Drive.");
    } finally {
      setUploadingDrive(false);
    }
  }

  return (
    <AdminAuthGuard>
      <div className="space-y-8">
        {/* Form Buat / Edit Album & Upload Foto dari PC */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-extrabold text-[#13315C]">
                {editingId
                  ? "Edit Album Galeri"
                  : "Tambah Album Galeri (Upload dari PC)"}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                {editingId
                  ? "Perbarui judul, kategori, tanggal, atau foto pada album galeri ini."
                  : "Pilih hingga 8 foto kegiatan langsung dari komputer/HP Anda untuk ditampilkan di halaman Galeri."}
              </p>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
                <span>Batal Edit</span>
              </button>
            )}
          </div>

          <form onSubmit={handleAddAlbum} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                  Kategori *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {GALLERY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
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
              disabled={saving || (!editingId && photos.length === 0)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B6B50] text-white font-bold text-sm hover:bg-[#14533e] disabled:opacity-60"
            >
              <Plus className="w-4 h-4" />
              <span>
                {saving
                  ? "Menyimpan..."
                  : editingId
                  ? "Simpan Perubahan"
                  : "Simpan Album Galeri"}
              </span>
            </button>
          </form>
        </div>

        {/* Opsional: Tautkan & Upload ke Google Drive */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-2.5">
            <FolderOpen className="w-5 h-5 text-[#13315C]" />
            <div>
              <h2 className="text-lg font-bold text-[#13315C]">
                Integrasi Google Drive (Opsional)
              </h2>
              <p className="text-xs text-slate-500">
                Gunakan bagian ini jika ingin menautkan folder Google Drive atau
                mengunggah file langsung ke Drive sekolah.
              </p>
            </div>
          </div>

          <form onSubmit={handleDriveUpload} className="space-y-3 border-b border-slate-100 pb-6">
            <p className="text-xs font-bold uppercase text-slate-600">
              1. Upload File ke Google Drive
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="file"
                required
                onChange={(e) => setDriveFile(e.target.files?.[0] ?? null)}
                className="w-full text-sm text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-slate-100 file:font-semibold"
              />
              <input
                type="text"
                value={driveFolderId}
                onChange={(e) => setDriveFolderId(e.target.value)}
                placeholder="ID Folder Drive Tujuan (Opsional)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            {driveMsg && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#1B6B50]" />
                <span>{driveMsg}</span>
              </div>
            )}
            <button
              type="submit"
              disabled={uploadingDrive}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#13315C] text-white font-bold text-xs hover:bg-[#0F2444] disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{uploadingDrive ? "Mengunggah..." : "Unggah ke Drive"}</span>
            </button>
          </form>

          <form onSubmit={handleAddDriveAlbum} className="space-y-3">
            <p className="text-xs font-bold uppercase text-slate-600">
              2. Tautkan Album Folder Google Drive
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                required
                placeholder="Judul Album"
                value={driveTitle}
                onChange={(e) => setDriveTitle(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="date"
                required
                value={driveDate}
                onChange={(e) => setDriveDate(e.target.value)}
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
                  value={driveType}
                  onChange={(e) =>
                    setDriveType(e.target.value as "photo" | "video")
                  }
                  className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="photo">Foto</option>
                  <option value="video">Video</option>
                </select>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2.5 rounded-xl bg-[#1B6B50] text-white font-bold text-sm inline-flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tautkan</span>
                </button>
              </div>
            </div>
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
                    <span className="inline-block text-[11px] font-bold uppercase text-[#1B6B50] mb-0.5">
                      {album.category ?? "Kegiatan Sekolah"}
                    </span>
                    <p className="font-semibold text-sm text-slate-800">
                      {album.title}
                    </p>
                    <p className="text-xs text-slate-400">
                      {album.eventDate} • {album.photos?.length ?? 0} foto
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditAlbum(album)}
                      className="p-2 rounded-lg text-[#13315C] hover:bg-slate-100"
                      title="Edit Album"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAlbum(album.id)}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                      title="Hapus Album"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminAuthGuard>
  );
}
