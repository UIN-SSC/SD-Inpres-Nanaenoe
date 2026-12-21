"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import AdminAuthGuard from "@/components/AdminAuthGuard";
import { DEFAULT_SCHOOL_PROFILE } from "@/lib/default-data";
import { getDriveImageUrl } from "@/lib/gdrive-urls";
import { compressImageToDataUrl } from "@/lib/image-upload";
import type { HeroSlideItem, SchoolProfile } from "@/lib/types";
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
  Download,
  HardDrive,
} from "lucide-react";

export default function AdminDashboardPage() {
  const [profile, setProfile] = useState<SchoolProfile>(DEFAULT_SCHOOL_PROFILE);
  const [heroSlides, setHeroSlides] = useState<HeroSlideItem[]>([
    { src: "/images/hero-sekolah.jpg", title: "" },
  ]);
  const [counts, setCounts] = useState({
    posts: 0,
    teachers: 0,
    ppdb: 0,
    messages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingSlides, setUploadingSlides] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [saveError, setSaveError] = useState("");
  const [photoStatus, setPhotoStatus] = useState("");
  const [backingUp, setBackingUp] = useState(false);
  const [backupMsg, setBackupMsg] = useState("");

  useEffect(() => {
    async function load() {
      if (!db) {
        setLoading(false);
        return;
      }
      try {
        const [
          profileSnap,
          metaSnap,
          postsSnap,
          teachersSnap,
          ppdbSnap,
          msgSnap,
        ] = await Promise.all([
          getDoc(doc(db, "settings", "school_profile")),
          getDoc(doc(db, "settings", "hero_slides_meta")),
          getDocs(collection(db, "posts")),
          getDocs(collection(db, "teachers")),
          getDocs(collection(db, "ppdb_registrations")),
          getDocs(collection(db, "messages")),
        ]);

        let loadedSlides: HeroSlideItem[] = [];
        if (metaSnap.exists()) {
          const count = Number(metaSnap.data().count ?? 0);
          if (count > 0) {
            const slideSnaps = await Promise.all(
              Array.from({ length: count }, (_, i) =>
                getDoc(doc(db!, "settings", `hero_slide_${i}`))
              )
            );
            loadedSlides = slideSnaps
              .filter((s) => s.exists() && Boolean(s.data().src))
              .map((s) => ({
                src: String(s.data()!.src),
                title: s.data()!.title ? String(s.data()!.title) : "",
              }));
          }
        }

        if (profileSnap.exists()) {
          const data = profileSnap.data() as Partial<SchoolProfile>;
          if (loadedSlides.length > 0) {
            setHeroSlides(loadedSlides);
          } else if (Array.isArray(data.heroSlides) && data.heroSlides.length > 0) {
            setHeroSlides(
              data.heroSlides.map((s) =>
                typeof s === "string" ? { src: s, title: "" } : s
              )
            );
          }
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
      const compressedDataUrl = await compressImageToDataUrl(file, 600, 0.82);
      setProfile((prev) => ({
        ...prev,
        principalPhotoDriveId: compressedDataUrl,
      }));
      setPhotoStatus(
        "Foto dari PC berhasil dipilih. Klik Simpan Semua Perubahan untuk menayangkan di beranda."
      );
    } catch {
      setPhotoStatus("Gagal memproses foto. Pastikan format gambar valid (JPG/PNG).");
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  }

  async function handleHeroSlidesUpload(e: ChangeEvent<HTMLInputElement>) {
    const fileList = e.target.files;
    if (!fileList?.length) return;
    setUploadingSlides(true);
    try {
      const added: HeroSlideItem[] = [];
      for (const file of Array.from(fileList).slice(0, 10)) {
        const dataUrl = await compressImageToDataUrl(file, 1000, 0.72);
        added.push({ src: dataUrl, title: "" });
      }
      setHeroSlides((prev) => [...prev, ...added].slice(0, 10));
    } finally {
      setUploadingSlides(false);
      e.target.value = "";
    }
  }

  async function handleReplaceHeroSlide(
    index: number,
    e: ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlides(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, 1000, 0.72);
      setHeroSlides((prev) =>
        prev.map((item, i) => (i === index ? { ...item, src: dataUrl } : item))
      );
    } finally {
      setUploadingSlides(false);
      e.target.value = "";
    }
  }

  function handleSlideTitleChange(index: number, title: string) {
    setHeroSlides((prev) =>
      prev.map((item, i) => (i === index ? { ...item, title } : item))
    );
  }

  function handleRemoveHeroSlide(index: number) {
    setHeroSlides((prev) => prev.filter((_, i) => i !== index));
  }

  async function saveSlidesSeparately(slidesToSave: HeroSlideItem[]) {
    if (!db) return;
    await Promise.all(
      slidesToSave.map((slide, i) =>
        setDoc(doc(db!, "settings", `hero_slide_${i}`), {
          src: slide.src,
          title: slide.title ?? "",
          order: i,
        })
      )
    );
    await setDoc(doc(db, "settings", "hero_slides_meta"), {
      count: slidesToSave.length,
    });
  }

  async function handleSaveSlider() {
    if (!db) return;
    setSaving(true);
    setSavedMsg("");
    setSaveError("");
    try {
      await saveSlidesSeparately(heroSlides);
      await setDoc(
        doc(db, "settings", "school_profile"),
        { heroSlides: [] },
        { merge: true }
      );
      setSavedMsg(
        `${heroSlides.length} foto & judul Slider Beranda berhasil disimpan dan ditayangkan!`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setSaveError(`Gagal menyimpan slider: ${msg}`);
    } finally {
      setSaving(false);
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    setSavedMsg("");
    setSaveError("");
    try {
      await saveSlidesSeparately(heroSlides);
      await setDoc(
        doc(db, "settings", "school_profile"),
        { ...profile, heroSlides: [] },
        { merge: true }
      );
      setSavedMsg("Seluruh profil, slider, foto & sambutan berhasil disimpan.");
      setPhotoStatus("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setSaveError(`Gagal menyimpan data: ${msg}`);
    } finally {
      setSaving(false);
    }
  }

  async function collectAllBackupData() {
    if (!db) return null;
    const safeGetDocs = async (colName: string) => {
      try {
        const snap = await getDocs(collection(db!, colName));
        return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      } catch {
        return [];
      }
    };

    let schoolProfileData = null;
    try {
      const profileSnap = await getDoc(doc(db, "settings", "school_profile"));
      schoolProfileData = profileSnap.exists() ? profileSnap.data() : null;
    } catch {
      schoolProfileData = profile;
    }

    const [
      teachers,
      posts,
      galleries,
      documents,
      achievements,
      extracurriculars,
      ppdb_registrations,
      messages,
    ] = await Promise.all([
      safeGetDocs("teachers"),
      safeGetDocs("posts"),
      safeGetDocs("galleries"),
      safeGetDocs("documents"),
      safeGetDocs("achievements"),
      safeGetDocs("extracurriculars"),
      safeGetDocs("ppdb_registrations"),
      safeGetDocs("messages"),
    ]);

    return {
      exportedAt: new Date().toISOString(),
      school_profile: schoolProfileData,
      teachers,
      posts,
      galleries,
      documents,
      achievements,
      extracurriculars,
      ppdb_registrations,
      messages,
    };
  }

  async function handleDownloadBackup() {
    setBackingUp(true);
    setBackupMsg("");
    try {
      const data = await collectAllBackupData();
      if (!data) return;
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `backup-sd-inpres-nanaenoe-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setBackupMsg("File backup JSON berhasil diunduh ke PC Anda.");
    } catch {
      setBackupMsg("Gagal membuat file backup.");
    } finally {
      setBackingUp(false);
    }
  }

  async function handleBackupToDrive() {
    setBackingUp(true);
    setBackupMsg("");
    try {
      const data = await collectAllBackupData();
      if (!data) return;

      const rawInput = (
        profile.backupDriveFolderId ||
        "https://drive.google.com/drive/folders/1DilYkCPQewbm3SnBPjT39aRwwDDTUg7T"
      ).trim();
      const match = rawInput.match(/folders\/([a-zA-Z0-9_-]+)/);
      const folderId = match ? match[1] : rawInput || "1DilYkCPQewbm3SnBPjT39aRwwDDTUg7T";
      const scriptUrl = (profile.backupAppsScriptUrl ?? "").trim();

      if (db && (rawInput || scriptUrl)) {
        await setDoc(
          doc(db, "settings", "school_profile"),
          {
            backupDriveFolderId: rawInput,
            backupAppsScriptUrl: scriptUrl,
          },
          { merge: true }
        );
      }

      const fileName = `backup-sd-inpres-nanaenoe-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;
      const jsonContent = JSON.stringify(data, null, 2);
      const token = await auth?.currentUser?.getIdToken();

      // Jika URL Web App Apps Script diisi, kirim lewat Apps Script
      if (scriptUrl) {
        const res = await fetch("/api/backup-apps-script", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            scriptUrl,
            folderId,
            fileName,
            content: jsonContent,
          }),
        });
        const rawText = await res.text();
        let resJson: { error?: string } = {};
        try {
          resJson = JSON.parse(rawText);
        } catch {
          resJson = { error: `HTTP ${res.status}: ${rawText.slice(0, 180)}` };
        }
        if (!res.ok) {
          setBackupMsg(`Gagal via Apps Script: ${resJson.error ?? "Terjadi kesalahan"}`);
        } else {
          setBackupMsg("Backup berhasil masuk ke folder Google Drive via Apps Script!");
        }
        return;
      }

      const file = new File([jsonContent], fileName, {
        type: "application/json",
      });
      const formData = new FormData();
      formData.append("file", file);
      formData.append("makePublic", "false");
      if (folderId) {
        formData.append("folderId", folderId);
      }

      const res = await fetch("/api/drive/upload", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      });
      const rawText = await res.text();
      let resJson: { error?: string; file?: { id: string } } = {};
      try {
        resJson = JSON.parse(rawText);
      } catch {
        resJson = { error: `HTTP ${res.status}: ${rawText.slice(0, 180)}` };
      }
      if (!res.ok) {
        setBackupMsg(`Gagal backup ke Drive: ${resJson.error ?? "Drive belum aktif"}`);
      } else {
        setBackupMsg(`Backup berhasil diunggah ke folder Google Drive Anda (File ID: ${resJson.file?.id ?? "-"}).`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setBackupMsg(`Gagal menghubungi endpoint Google Drive: ${msg}`);
    } finally {
      setBackingUp(false);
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

              {saveError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm">
                  {saveError}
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

              {/* Pengaturan Slider Banner Beranda (Hero) */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-extrabold text-[#13315C]">
                      Slider Foto Background Beranda (Geser Tiap 10 Detik)
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Upload hingga 10 foto dari PC untuk berganti otomatis dari
                      kanan ke kiri di bagian atas beranda.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#13315C] text-white text-xs font-bold hover:bg-[#0F2444] transition-colors">
                      {uploadingSlides ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      <span>
                        {uploadingSlides
                          ? "Memproses..."
                          : "Tambah Foto Slider dari PC"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleHeroSlidesUpload}
                        disabled={uploadingSlides}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleSaveSlider}
                      disabled={saving}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B6B50] text-white text-xs font-bold hover:bg-[#14533e] disabled:opacity-60"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{saving ? "Menyimpan..." : "Simpan Slider"}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {heroSlides.map((slide, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs flex flex-col"
                    >
                      <div className="relative aspect-[16/9] bg-slate-200">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={slide.src}
                          alt={slide.title || `Slide ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-md bg-black/70 text-white text-[10px] font-bold">
                          Slide {idx + 1}
                        </span>
                      </div>

                      <div className="p-3 space-y-2.5">
                        <input
                          type="text"
                          value={slide.title ?? ""}
                          onChange={(e) =>
                            handleSlideTitleChange(idx, e.target.value)
                          }
                          placeholder="Judul foto / kegiatan..."
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#13315C]/25"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#13315C] text-[11px] font-bold transition-colors">
                            <Upload className="w-3.5 h-3.5" />
                            <span>Ganti Foto</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleReplaceHeroSlide(idx, e)}
                              disabled={uploadingSlides}
                              className="hidden"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => handleRemoveHeroSlide(idx)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-[11px] font-bold transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pengaturan Running Text (Sekilas Info) */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
                <div>
                  <h2 className="text-base font-extrabold text-[#13315C]">
                    Running Text (Sekilas Info)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Pilih sumber teks berjalan di bawah banner utama: otomatis
                    dari Berita &amp; Pengumuman, input manual, atau gabungan
                    keduanya.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Mode Sekilas Info
                  </label>
                  <select
                    value={profile.runningTextMode ?? "both"}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        runningTextMode: e.target.value as
                          | "auto"
                          | "manual"
                          | "both",
                      })
                    }
                    className="w-full sm:w-80 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                  >
                    <option value="both">
                      Gabungan (Input Manual + Otomatis Berita/Pengumuman)
                    </option>
                    <option value="auto">
                      Otomatis dari Berita &amp; Pengumuman Saja
                    </option>
                    <option value="manual">Input Manual Saja</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Teks Sekilas Info Manual (1 baris = 1 pengumuman berjalan)
                  </label>
                  <textarea
                    rows={3}
                    value={(profile.runningTextItems ?? []).join("\n")}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        runningTextItems: e.target.value.split("\n"),
                      })
                    }
                    placeholder="Contoh: Pelaksanaan Ujian Sekolah dilaksanakan tanggal 25/2026 di Sekolah..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                </div>
              </div>

              {/* Pengaturan Media Sosial (Facebook & Instagram) */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
                <div>
                  <h2 className="text-base font-extrabold text-[#13315C]">
                    Media Sosial &amp; Auto-Post Facebook
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Link Facebook &amp; Instagram akan tampil di pojok kanan atas
                    website. Isi Page ID &amp; Token jika ingin berita otomatis
                    ter-posting ke Halaman Facebook sekolah.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Link Halaman Facebook
                    </label>
                    <input
                      type="url"
                      value={profile.facebookUrl ?? ""}
                      onChange={(e) =>
                        setProfile({ ...profile, facebookUrl: e.target.value })
                      }
                      placeholder="https://www.facebook.com/sdinpresnanaenoe"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Link Instagram Sekolah
                    </label>
                    <input
                      type="url"
                      value={profile.instagramUrl ?? ""}
                      onChange={(e) =>
                        setProfile({ ...profile, instagramUrl: e.target.value })
                      }
                      placeholder="https://www.instagram.com/sdinpresnanaenoe"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Facebook Page ID (Opsional untuk Auto-Post)
                    </label>
                    <input
                      type="text"
                      value={profile.fbPageId ?? ""}
                      onChange={(e) =>
                        setProfile({ ...profile, fbPageId: e.target.value })
                      }
                      placeholder="Contoh: 123456789012345"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Facebook Page Access Token (Opsional)
                    </label>
                    <input
                      type="password"
                      value={profile.fbPageAccessToken ?? ""}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          fbPageAccessToken: e.target.value,
                        })
                      }
                      placeholder="EAA..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                </div>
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

        {/* Backup Data Website */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div>
            <h2 className="text-lg font-extrabold text-[#13315C]">
              Backup Data Website &amp; Google Drive
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Cadangkan seluruh data sekolah (profil, guru, berita, galeri,
              dokumen, PPDB, dan pesan) ke PC atau langsung ke folder Google
              Drive SD Inpres Nanaenoe.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Link Folder Google Drive Tujuan Backup
              </label>
              <input
                type="text"
                value={profile.backupDriveFolderId ?? ""}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    backupDriveFolderId: e.target.value,
                  })
                }
                placeholder="https://drive.google.com/drive/folders/..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                URL Web App Google Apps Script (Disarankan untuk Akun Gmail Biasa)
              </label>
              <input
                type="text"
                value={profile.backupAppsScriptUrl ?? ""}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    backupAppsScriptUrl: e.target.value,
                  })
                }
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          {backupMsg && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800">
              {backupMsg}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleDownloadBackup}
              disabled={backingUp}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#13315C] text-white text-xs font-bold hover:bg-[#0F2444] disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              <span>{backingUp ? "Memproses..." : "Unduh Backup JSON ke PC"}</span>
            </button>

            <button
              type="button"
              onClick={handleBackupToDrive}
              disabled={backingUp}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B6B50] text-white text-xs font-bold hover:bg-[#14533e] disabled:opacity-60"
            >
              <HardDrive className="w-4 h-4" />
              <span>{backingUp ? "Mengunggah..." : "Backup ke Google Drive"}</span>
            </button>
          </div>
        </div>
      </div>
    </AdminAuthGuard>
  );
}
