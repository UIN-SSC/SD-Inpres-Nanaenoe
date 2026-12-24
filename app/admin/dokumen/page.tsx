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
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import AdminAuthGuard from "@/components/AdminAuthGuard";
import type { SchoolDocument } from "@/lib/types";
import { Edit3, FileText, Loader2, Plus, Trash2, X } from "lucide-react";

export default function AdminDokumenPage() {
  const [docsList, setDocsList] = useState<SchoolDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] =
    useState<SchoolDocument["category"]>("kalender");
  const [driveFileId, setDriveFileId] = useState("");

  async function loadDocuments() {
    if (!db) {
      setLoading(false);
      return;
    }
    try {
      const q = query(collection(db, "documents"), orderBy("updatedAt", "desc"));
      const snap = await getDocs(q);
      setDocsList(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title ?? ""),
            category:
              (data.category as SchoolDocument["category"]) ?? "kurikulum",
            driveFileId: String(data.driveFileId ?? ""),
            updatedAt: data.updatedAt?.toDate
              ? data.updatedAt.toDate().toLocaleDateString("id-ID")
              : "-",
          };
        })
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDocuments();
  }, []);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setCategory("kalender");
    setDriveFileId("");
  }

  function startEdit(d: SchoolDocument) {
    setEditingId(d.id);
    setTitle(d.title);
    setCategory(d.category);
    setDriveFileId(d.driveFileId);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    try {
      if (editingId) {
        await updateDoc(doc(db, "documents", editingId), {
          title,
          category,
          driveFileId,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, "documents"), {
          title,
          category,
          driveFileId,
          updatedAt: serverTimestamp(),
        });
      }
      resetForm();
      await loadDocuments();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!db) return;
    await deleteDoc(doc(db, "documents", id));
    setDocsList((prev) => prev.filter((item) => item.id !== id));
    if (editingId === id) resetForm();
  }

  return (
    <AdminAuthGuard>
      <div className="space-y-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center justify-between gap-4 mb-1">
            <h1 className="text-xl font-extrabold text-[#13315C]">
              {editingId
                ? "Edit Dokumen & PDF Sekolah"
                : "Tambah Dokumen & PDF Sekolah"}
            </h1>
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
          <p className="text-xs text-slate-500 mb-4">
            Dokumen akan tampil otomatis pada halaman Kurikulum, Kalender
            Akademik, atau PPDB.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Judul Dokumen *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Kalender Akademik TA 2026/2027 (PDF)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Kategori *
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as SchoolDocument["category"])
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="kalender">Kalender Akademik</option>
                  <option value="kurikulum">Kurikulum</option>
                  <option value="ppdb">Brosur / Formulir PPDB</option>
                  <option value="umum">Dokumen &amp; Formulir Umum (Unduhan)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                ID File Google Drive atau Tautan URL PDF *
              </label>
              <input
                type="text"
                required
                value={driveFileId}
                onChange={(e) => setDriveFileId(e.target.value)}
                placeholder="Masukkan ID File Drive atau URL https://..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B6B50] text-white font-bold text-sm hover:bg-[#14533e] disabled:opacity-60"
            >
              <Plus className="w-4 h-4" />
              <span>
                {saving
                  ? "Menyimpan..."
                  : editingId
                  ? "Simpan Perubahan"
                  : "Simpan Dokumen"}
              </span>
            </button>
          </form>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <h2 className="text-lg font-bold text-[#13315C] mb-4">
            Daftar Dokumen di Firestore
          </h2>
          {loading ? (
            <div className="flex items-center gap-2 text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Memuat dokumen...</span>
            </div>
          ) : docsList.length === 0 ? (
            <p className="text-sm text-slate-500">
              Belum ada dokumen tersimpan di Firestore.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {docsList.map((d) => (
                <div
                  key={d.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-5 h-5 text-[#13315C] shrink-0" />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-800 truncate">
                        {d.title}
                      </p>
                      <p className="text-xs text-slate-400">
                        Kategori: {d.category} • Diperbarui: {d.updatedAt}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(d)}
                      className="p-2 rounded-lg text-[#13315C] hover:bg-slate-100"
                      title="Edit Dokumen"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(d.id)}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                      title="Hapus Dokumen"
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
