"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import AdminAuthGuard from "@/components/AdminAuthGuard";
import { DEFAULT_SCHOOL_PROFILE } from "@/lib/default-data";
import type { SchoolProfile } from "@/lib/types";
import {
  CheckCircle2,
  Loader2,
  Save,
  Newspaper,
  Users,
  UserCheck,
  Mail,
} from "lucide-react";

export default function AdminDashboardPage() {
  const [profile, setProfile] = useState<SchoolProfile>(DEFAULT_SCHOOL_PROFILE);
  const [counts, setCounts] = useState({
    posts: 0,
    teachers: 0,
    ppdb: 0,
    messages: 0,
  });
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
        const [profileSnap, postsSnap, teachersSnap, ppdbSnap, msgSnap] =
          await Promise.all([
            getDoc(doc(db, "settings", "school_profile")),
            getDocs(collection(db, "posts")),
            getDocs(collection(db, "teachers")),
            getDocs(collection(db, "ppdb_registrations")),
            getDocs(collection(db, "messages")),
          ]);

        if (profileSnap.exists()) {
          const data = profileSnap.data() as Partial<SchoolProfile>;
          setProfile({
            ...DEFAULT_SCHOOL_PROFILE,
            ...data,
            stats: {
              ...DEFAULT_SCHOOL_PROFILE.stats,
              ...(data.stats ?? {}),
            },
            mission: data.mission?.length
              ? data.mission
              : DEFAULT_SCHOOL_PROFILE.mission,
            history: data.history?.length
              ? data.history
              : DEFAULT_SCHOOL_PROFILE.history,
          });
        }

        setCounts({
          posts: postsSnap.size,
          teachers: teachersSnap.size,
          ppdb: ppdbSnap.size,
          messages: msgSnap.size,
        });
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
      setSavedMsg("Seluruh profil sekolah berhasil disimpan ke Firestore.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminAuthGuard>
      <div className="space-y-6">
        {/* Ringkasan Cepat */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            href="/admin/berita"
            className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:border-[#13315C]/40 transition-colors flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#13315C] flex items-center justify-center shrink-0">
              <Newspaper className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-extrabold text-[#13315C]">
                {counts.posts}
              </p>
              <p className="text-xs text-slate-500">Berita di Firestore</p>
            </div>
          </Link>

          <Link
            href="/admin/guru"
            className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:border-[#13315C]/40 transition-colors flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#1B6B50] flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-extrabold text-[#1B6B50]">
                {counts.teachers}
              </p>
              <p className="text-xs text-slate-500">Guru &amp; Staf</p>
            </div>
          </Link>

          <Link
            href="/admin/ppdb"
            className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:border-[#13315C]/40 transition-colors flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-extrabold text-amber-600">
                {counts.ppdb}
              </p>
              <p className="text-xs text-slate-500">Pendaftar PPDB</p>
            </div>
          </Link>

          <Link
            href="/admin/ppdb"
            className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:border-[#13315C]/40 transition-colors flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-extrabold text-indigo-700">
                {counts.messages}
              </p>
              <p className="text-xs text-slate-500">Pesan Masuk</p>
            </div>
          </Link>
        </div>

        {/* Form Editor Profil Sekolah */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-[#13315C]">
              Pengaturan Profil Sekolah
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Kelola identitas sekolah, sambutan kepala sekolah, visi &amp;
              misi, sejarah, dan statistik yang tampil di website.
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
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{savedMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                    NPSN
                  </label>
                  <input
                    type="text"
                    value={profile.npsn ?? ""}
                    onChange={(e) =>
                      setProfile({ ...profile, npsn: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Jam Operasional
                  </label>
                  <input
                    type="text"
                    value={profile.operatingHours ?? ""}
                    onChange={(e) =>
                      setProfile({ ...profile, operatingHours: e.target.value })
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    URL / Drive ID Foto Kepala Sekolah
                  </label>
                  <input
                    type="text"
                    value={profile.principalPhotoDriveId}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        principalPhotoDriveId: e.target.value,
                      })
                    }
                    placeholder="ID File Drive atau URL https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Sambutan Kepala Sekolah
                </label>
                <textarea
                  rows={3}
                  value={profile.principalWelcome}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      principalWelcome: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Visi Sekolah
                </label>
                <textarea
                  rows={2}
                  value={profile.vision}
                  onChange={(e) =>
                    setProfile({ ...profile, vision: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Misi Sekolah (1 baris = 1 poin misi)
                </label>
                <textarea
                  rows={4}
                  value={profile.mission.join("\n")}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      mission: e.target.value.split("\n"),
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Sejarah Sekolah (1 baris = 1 paragraf)
                </label>
                <textarea
                  rows={4}
                  value={(profile.history ?? []).join("\n")}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      history: e.target.value.split("\n"),
                    })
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
                <span>{saving ? "Menyimpan..." : "Simpan Semua Perubahan"}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </AdminAuthGuard>
  );
}
