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
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import AdminAuthGuard from "@/components/AdminAuthGuard";
import { DEFAULT_TEACHERS } from "@/lib/default-data";
import type { Teacher } from "@/lib/types";
import { Plus, Trash2, Edit3, Loader2, Sparkles, X } from "lucide-react";

export default function AdminGuruPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [nipOptional, setNipOptional] = useState("");
  const [role, setRole] = useState("");
  const [classAssigned, setClassAssigned] = useState("");
  const [photoDriveId, setPhotoDriveId] = useState("");
  const [order, setOrder] = useState(1);

  async function loadTeachers() {
    if (!db) {
      setLoading(false);
      return;
    }
    try {
      const q = query(collection(db, "teachers"), orderBy("order", "asc"));
      const snap = await getDocs(q);
      setTeachers(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Teacher, "id">),
        }))
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTeachers();
  }, []);

  function resetForm() {
    setEditingId(null);
    setName("");
    setNipOptional("");
    setRole("");
    setClassAssigned("");
    setPhotoDriveId("");
    setOrder(teachers.length + 1);
  }

  function startEdit(t: Teacher) {
    setEditingId(t.id);
    setName(t.name);
    setNipOptional(t.nipOptional);
    setRole(t.role);
    setClassAssigned(t.classAssigned);
    setPhotoDriveId(t.photoDriveId);
    setOrder(t.order);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    try {
      const payload = {
        name,
        nipOptional,
        role,
        classAssigned,
        photoDriveId,
        order: Number(order) || 1,
      };

      if (editingId) {
        await updateDoc(doc(db, "teachers", editingId), payload);
      } else {
        await addDoc(collection(db, "teachers"), payload);
      }
      resetForm();
      await loadTeachers();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!db) return;
    await deleteDoc(doc(db, "teachers", id));
    setTeachers((prev) => prev.filter((t) => t.id !== id));
  }

  async function handleSeedDefaults() {
    if (!db) return;
    setSaving(true);
    try {
      for (const t of DEFAULT_TEACHERS) {
        await addDoc(collection(db, "teachers"), {
          name: t.name,
          nipOptional: t.nipOptional,
          role: t.role,
          classAssigned: t.classAssigned,
          photoDriveId: t.photoDriveId,
          order: t.order,
        });
      }
      await loadTeachers();
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminAuthGuard>
      <div className="space-y-8">
        {/* Form Tambah / Edit Guru */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h1 className="text-xl font-extrabold text-[#13315C]">
              {editingId ? "Edit Data Guru & Staf" : "Tambah Guru / Staf Baru"}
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

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Nama Lengkap &amp; Gelar *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Maria Goreti Bete, S.Pd."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  NIP (Opsional)
                </label>
                <input
                  type="text"
                  value={nipOptional}
                  onChange={(e) => setNipOptional(e.target.value)}
                  placeholder="Kosongkan jika belum ada"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Jabatan / Peran *
                </label>
                <input
                  type="text"
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Contoh: Guru Kelas V"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Kelas / Tugas *
                </label>
                <input
                  type="text"
                  required
                  value={classAssigned}
                  onChange={(e) => setClassAssigned(e.target.value)}
                  placeholder="Contoh: Kelas V"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Urutan Tampil
                </label>
                <input
                  type="number"
                  min={1}
                  value={order}
                  onChange={(e) => setOrder(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                URL / Drive ID Foto (Opsional)
              </label>
              <input
                type="text"
                value={photoDriveId}
                onChange={(e) => setPhotoDriveId(e.target.value)}
                placeholder="ID File Google Drive atau URL https://..."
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
                  : "Tambah Guru / Staf"}
              </span>
            </button>
          </form>
        </div>

        {/* Daftar Guru */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-bold text-[#13315C]">
              Daftar Guru &amp; Staf di Firestore
            </h2>
            {teachers.length === 0 && !loading && (
              <button
                type="button"
                onClick={handleSeedDefaults}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold hover:bg-amber-100"
              >
                <Sparkles className="w-4 h-4" />
                <span>Isi Data Contoh Awal</span>
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex items-center gap-2 text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Memuat data guru...</span>
            </div>
          ) : teachers.length === 0 ? (
            <p className="text-sm text-slate-500">
              Belum ada data guru tersimpan di Firestore (halaman publik
              sementara menampilkan data bawaan).
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {teachers.map((t) => (
                <div
                  key={t.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-bold text-slate-900 text-sm">
                      {t.order}. {t.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {t.role} • {t.classAssigned}
                      {t.nipOptional ? ` • NIP: ${t.nipOptional}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(t)}
                      className="p-2 rounded-lg text-[#13315C] hover:bg-slate-100"
                      title="Edit"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(t.id)}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                      title="Hapus"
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
