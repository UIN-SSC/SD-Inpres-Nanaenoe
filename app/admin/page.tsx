"use client";

import { useEffect, useState, type FormEvent } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import AdminAuthGuard from "@/components/AdminAuthGuard";
import { DEFAULT_SCHOOL_PROFILE } from "@/lib/default-data";
import type { SchoolProfile } from "@/lib/types";
import { CheckCircle2, Loader2, Save } from "lucide-react";

export default function AdminDashboardPage() {
  const [profile, setProfile] = useState<SchoolProfile>(DEFAULT_SCHOOL_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    async function load() {
      if (!db) {
        setLoading(false);
        return;
      }
      try {
        const snap = await getDoc(doc(db, "settings", "school_profile"));
        if (snap.exists()) {
          const data = snap.data() as Partial<SchoolProfile>;
          setProfile({
            ...DEFAULT_SCHOOL_PROFILE,
            ...data,
            stats: {
              ...DEFAULT_SCHOOL_PROFILE.stats,
              ...(data.stats ?? {}),
            },
          });
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    setSavedMsg("");
    try {
      await setDoc(doc(db, "settings", "school_profile"), profile, {
        merge: true,
      });
      setSavedMsg("Profil sekolah berhasil diperbarui.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminAuthGuard>
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#13315C]">
            Dashboard Admin &amp; Profil Sekolah
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Perbarui informasi utama sekolah, sambutan kepala sekolah, dan
            statistik beranda.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-slate-500 py-8">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Memuat data profil...</span>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-5">
            {savedMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{savedMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Nama Sekolah
                </label>
                <input
                  type="text"
                  value={profile.schoolName}
                  onChange={(e) =>
                    setProfile({ ...profile, schoolName: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Nama Kepala Sekolah
                </label>
                <input
                  type="text"
                  value={profile.principalName}
                  onChange={(e) =>
                    setProfile({ ...profile, principalName: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  WhatsApp Admin (628...)
                </label>
                <input
                  type="text"
                  value={profile.whatsapp}
                  onChange={(e) =>
                    setProfile({ ...profile, whatsapp: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Email Resmi
                </label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) =>
                    setProfile({ ...profile, email: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Alamat Lengkap
              </label>
              <input
                type="text"
                value={profile.address}
                onChange={(e) =>
                  setProfile({ ...profile, address: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Sambutan Kepala Sekolah
              </label>
              <textarea
                rows={4}
                value={profile.principalWelcome}
                onChange={(e) =>
                  setProfile({ ...profile, principalWelcome: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Siswa Aktif
                </label>
                <input
                  type="number"
                  value={profile.stats.students}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      stats: {
                        ...profile.stats,
                        students: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Guru &amp; Staf
                </label>
                <input
                  type="number"
                  value={profile.stats.teachers}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      stats: {
                        ...profile.stats,
                        teachers: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Ruang Kelas
                </label>
                <input
                  type="number"
                  value={profile.stats.classrooms}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      stats: {
                        ...profile.stats,
                        classrooms: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Akreditasi
                </label>
                <input
                  type="text"
                  value={profile.stats.accreditation}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      stats: {
                        ...profile.stats,
                        accreditation: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#1B6B50] text-white font-bold text-sm hover:bg-[#14533e] disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Menyimpan..." : "Simpan Perubahan"}</span>
            </button>
          </form>
        )}
      </div>
    </AdminAuthGuard>
  );
}
