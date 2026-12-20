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
import {
  DEFAULT_ACHIEVEMENTS,
  DEFAULT_EXTRACURRICULARS,
} from "@/lib/default-data";
import type { Achievement, Extracurricular } from "@/lib/types";
import {
  Compass,
  Edit3,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from "lucide-react";

export default function AdminAkademikPage() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [extras, setExtras] = useState<Extracurricular[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form Prestasi
  const [editAchId, setEditAchId] = useState<string | null>(null);
  const [achYear, setAchYear] = useState("2026");
  const [achTitle, setAchTitle] = useState("");
  const [achCategory, setAchCategory] = useState("Akademik");
  const [achLevel, setAchLevel] = useState("");

  // Form Ekstrakurikuler
  const [editEksId, setEditEksId] = useState<string | null>(null);
  const [eksName, setEksName] = useState("");
  const [eksSchedule, setEksSchedule] = useState("");
  const [eksCoach, setEksCoach] = useState("");
  const [eksDesc, setEksDesc] = useState("");

  async function loadData() {
    if (!db) {
      setLoading(false);
      return;
    }
    try {
      const [achSnap, eksSnap] = await Promise.all([
        getDocs(query(collection(db, "achievements"), orderBy("year", "desc"))),
        getDocs(collection(db, "extracurriculars")),
      ]);

      setAchievements(
        achSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Achievement, "id">),
        }))
      );
      setExtras(
        eksSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Extracurricular, "id">),
        }))
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function resetAchForm() {
    setEditAchId(null);
    setAchYear("2026");
    setAchTitle("");
    setAchCategory("Akademik");
    setAchLevel("");
  }

  function startEditAch(a: Achievement) {
    setEditAchId(a.id);
    setAchYear(a.year);
    setAchTitle(a.title);
    setAchCategory(a.category);
    setAchLevel(a.level);
  }

  async function handleAchievementSubmit(e: FormEvent) {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    try {
      const payload = {
        year: achYear,
        title: achTitle,
        category: achCategory,
        level: achLevel,
      };
      if (editAchId) {
        await updateDoc(doc(db, "achievements", editAchId), payload);
      } else {
        await addDoc(collection(db, "achievements"), payload);
      }
      resetAchForm();
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAchievement(id: string) {
    if (!db) return;
    await deleteDoc(doc(db, "achievements", id));
    setAchievements((prev) => prev.filter((item) => item.id !== id));
    if (editAchId === id) resetAchForm();
  }

  function resetEksForm() {
    setEditEksId(null);
    setEksName("");
    setEksSchedule("");
    setEksCoach("");
    setEksDesc("");
  }

  function startEditEks(e: Extracurricular) {
    setEditEksId(e.id);
    setEksName(e.name);
    setEksSchedule(e.schedule);
    setEksCoach(e.coach);
    setEksDesc(e.desc);
  }

  async function handleExtraSubmit(e: FormEvent) {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    try {
      const payload = {
        name: eksName,
        schedule: eksSchedule,
        coach: eksCoach,
        desc: eksDesc,
      };
      if (editEksId) {
        await updateDoc(doc(db, "extracurriculars", editEksId), payload);
      } else {
        await addDoc(collection(db, "extracurriculars"), payload);
      }
      resetEksForm();
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteExtra(id: string) {
    if (!db) return;
    await deleteDoc(doc(db, "extracurriculars", id));
    setExtras((prev) => prev.filter((item) => item.id !== id));
    if (editEksId === id) resetEksForm();
  }

  async function seedAchievements() {
    if (!db) return;
    setSaving(true);
    try {
      for (const a of DEFAULT_ACHIEVEMENTS) {
        await addDoc(collection(db, "achievements"), {
          year: a.year,
          title: a.title,
          category: a.category,
          level: a.level,
        });
      }
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function seedExtras() {
    if (!db) return;
    setSaving(true);
    try {
      for (const e of DEFAULT_EXTRACURRICULARS) {
        await addDoc(collection(db, "extracurriculars"), {
          name: e.name,
          schedule: e.schedule,
          coach: e.coach,
          desc: e.desc,
        });
      }
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminAuthGuard>
      <div className="space-y-8">
        {/* Kelola Prestasi Siswa */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Trophy className="w-5 h-5 text-amber-600" />
              <h1 className="text-xl font-extrabold text-[#13315C]">
                {editAchId ? "Edit Prestasi Siswa" : "Kelola Prestasi Siswa"}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              {editAchId && (
                <button
                  type="button"
                  onClick={resetAchForm}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  <X className="w-4 h-4" />
                  <span>Batal Edit</span>
                </button>
              )}
              {achievements.length === 0 && !loading && (
                <button
                  type="button"
                  onClick={seedAchievements}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Isi Data Contoh</span>
                </button>
              )}
            </div>
          </div>

          <form onSubmit={handleAchievementSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                required
                placeholder="Tahun (2026)"
                value={achYear}
                onChange={(e) => setAchYear(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Kategori (Akademik / Olahraga / Seni)"
                value={achCategory}
                onChange={(e) => setAchCategory(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Tingkat (Kecamatan / Kabupaten)"
                value={achLevel}
                onChange={(e) => setAchLevel(e.target.value)}
                className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                placeholder="Nama Prestasi / Kejuaraan *"
                value={achTitle}
                onChange={(e) => setAchTitle(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1B6B50] text-white font-bold text-sm hover:bg-[#14533e] disabled:opacity-60"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {editAchId ? "Simpan Perubahan" : "Tambah Prestasi"}
                </span>
              </button>
            </div>
          </form>

          {loading ? (
            <div className="flex items-center gap-2 text-slate-500 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Memuat...</span>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {achievements.map((a) => (
                <div
                  key={a.id}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-bold text-sm text-slate-800">
                      [{a.year}] {a.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {a.category} • Tingkat {a.level}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditAch(a)}
                      className="p-2 rounded-lg text-[#13315C] hover:bg-slate-100"
                      title="Edit Prestasi"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAchievement(a.id)}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                      title="Hapus Prestasi"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Kelola Ekstrakurikuler */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Compass className="w-5 h-5 text-[#1B6B50]" />
              <h2 className="text-xl font-extrabold text-[#13315C]">
                {editEksId ? "Edit Ekstrakurikuler" : "Kelola Ekstrakurikuler"}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              {editEksId && (
                <button
                  type="button"
                  onClick={resetEksForm}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  <X className="w-4 h-4" />
                  <span>Batal Edit</span>
                </button>
              )}
              {extras.length === 0 && !loading && (
                <button
                  type="button"
                  onClick={seedExtras}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Isi Data Contoh</span>
                </button>
              )}
            </div>
          </div>

          <form onSubmit={handleExtraSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Nama Ekstrakurikuler *"
                value={eksName}
                onChange={(e) => setEksName(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Jadwal (Setiap Jumat, 15.00 WITA)"
                value={eksSchedule}
                onChange={(e) => setEksSchedule(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Nama Pembina *"
                value={eksCoach}
                onChange={(e) => setEksCoach(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                placeholder="Deskripsi singkat kegiatan *"
                value={eksDesc}
                onChange={(e) => setEksDesc(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#13315C] text-white font-bold text-sm hover:bg-[#0F2444] disabled:opacity-60"
              >
                <Plus className="w-4 h-4" />
                <span>{editEksId ? "Simpan Perubahan" : "Tambah Ekskul"}</span>
              </button>
            </div>
          </form>

          <div className="divide-y divide-slate-100">
            {extras.map((e) => (
              <div
                key={e.id}
                className="py-3 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-bold text-sm text-slate-800">{e.name}</p>
                  <p className="text-xs text-slate-500">
                    {e.schedule} • Pembina: {e.coach}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditEks(e)}
                    className="p-2 rounded-lg text-[#13315C] hover:bg-slate-100"
                    title="Edit Ekskul"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteExtra(e.id)}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                    title="Hapus Ekskul"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminAuthGuard>
  );
}
