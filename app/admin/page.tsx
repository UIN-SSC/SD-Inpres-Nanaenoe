"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import AdminAuthGuard from "@/components/AdminAuthGuard";
import { DEFAULT_SCHOOL_PROFILE } from "@/lib/default-data";
import { getDriveImageUrl } from "@/lib/gdrive-urls";
import type { SchoolProfile } from "@/lib/types";
import {
  CheckCircle2,
  Loader2,
  Save,
  Newspaper,
  Users,
  UserCheck,
  Mail,
  Upload,
  Trash2,
} from "lucide-react";

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSize = 600;
        let { width, height } = img;
        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas not supported"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => reject(new Error("Gagal membaca gambar"));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Gagal membaca file"));
    reader.readAsDataURL(file);
  });
}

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
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [photoStatus, setPhotoStatus] = useState("");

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

  async function handlePrincipalPhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    setPhotoStatus("");
    try {
      // Coba unggah ke Google Drive terlebih dahulu jika sudah dikonfigurasi
      const token = await auth?.currentUser?.getIdToken();
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/drive/upload", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        const driveId = data.file?.id ?? "";
        if (driveId) {
          setProfile((prev) => ({ ...prev, principalPhotoDriveId: driveId }));
          setPhotoStatus(
            "Foto berhasil diunggah ke Google Drive. Jangan lupa klik Simpan!"
          );
          return;
        }
      }

      // Fallback otomatis: kompres & simpan langsung ke Firestore agar langsung tampil
      const compressedDataUrl = await compressImageToDataUrl(file);
      setProfile((prev) => ({
        ...prev,
        principalPhotoDriveId: compressedDataUrl,
      }));
      setPhotoStatus(
        "Foto berhasil diproses. Klik Simpan Perubahan untuk menayangkan di beranda."
      );
    } catch {
      setPhotoStatus("Gagal memproses foto. Pastikan format gambar valid (JPG/PNG).");
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    setSavedMsg("");
    try {
      await setDoc(doc(db, "settings", "school_profile"), profile, {
        merge: true,
      });
      setSavedMsg("Seluruh profil, foto & sambutan kepala sekolah berhasil disimpan.");
      setPhotoStatus("");
    } finally {
      setSaving(false);
    }
  }

  const previewImg = profile.principalPhotoDriveId
    ? getDriveImageUrl(profile.principalPhotoDriveId)
    : "";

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

        {/* Form Editor Profil & Sambutan Kepala Sekolah */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-[#13315C]">
              Profil Sekolah, Foto &amp; Sambutan Kepala Sekolah
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Unggah foto kepala sekolah, edit kata sambutan, identitas sekolah,
              visi &amp; misi, dan statistik beranda.
            </p>
          </div>

          {loading ? (
            <div className="flex items-center gap-2 text-slate-500 py-8">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Memuat data profil...</span>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-6">
              {savedMsg && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{savedMsg}</span>
                </div>
              )}

              {/* Bagian Khusus Foto & Kata Sambutan Kepala Sekolah */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 space-y-5">
                <h2 className="text-base font-extrabold text-[#13315C]">
                  Foto &amp; Kata Sambutan Kepala Sekolah
                </h2>

                <div className="flex flex-col sm:flex-row gap-6 items-start">
                  {/* Preview Foto */}
                  <div className="shrink-0 space-y-2">
                    <div className="w-36 h-44 rounded-2xl overflow-hidden bg-gradient-to-br from-[#13315C] to-[#1B6B50] border-2 border-amber-300 flex items-center justify-center shadow-xs">
                      {previewImg ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={previewImg}
                          alt={profile.principalName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <UserCheck className="w-12 h-12 text-amber-300" />
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#13315C] text-white text-xs font-bold hover:bg-[#0F2444] transition-colors">
                        {uploadingPhoto ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {uploadingPhoto ? "Mengunggah..." : "Upload Foto"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePrincipalPhotoUpload}
                          disabled={uploadingPhoto}
                          className="hidden"
                        />
                      </label>

                      {profile.principalPhotoDriveId && (
                        <button
                          type="button"
                          onClick={() =>
                            setProfile({ ...profile, principalPhotoDriveId: "" })
                          }
                          title="Hapus Foto"
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 border border-red-200"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Input Nama & Kata Sambutan */}
                  <div className="flex-1 w-full space-y-4">
                    {photoStatus && (
                      <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium">
                        {photoStatus}
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                        Nama Kepala Sekolah
                      </label>
                      <input
                        type="text"
                        value={profile.principalName}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            principalName: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                        Kata Sambutan Kepala Sekolah
                      </label>
                      <textarea
                        rows={4}
                        value={profile.principalWelcome}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            principalWelcome: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>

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
