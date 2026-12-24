"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import AdminAuthGuard from "@/components/AdminAuthGuard";
import { DEFAULT_POSTS } from "@/lib/default-data";
import { compressImageToDataUrl } from "@/lib/image-upload";
import { getDriveImageUrl } from "@/lib/gdrive-urls";
import { generateJournalisticNews } from "@/lib/journalist-generator";
import type { Post, PostCategory, SchoolProfile } from "@/lib/types";
import {
  Edit3,
  Facebook,
  Image as ImageIcon,
  Loader2,
  Newspaper,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from "lucide-react";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AdminBeritaPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<PostCategory>("kegiatan");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [coverDriveId, setCoverDriveId] = useState("");
  const [autoPostFb, setAutoPostFb] = useState(false);
  const [fbStatus, setFbStatus] = useState("");

  // Generator Berita 5W+1H
  const [showGenerator, setShowGenerator] = useState(true);
  const [wWhat, setWWhat] = useState("");
  const [wWho, setWWho] = useState("");
  const [wWhen, setWWhen] = useState("");
  const [wWhere, setWWhere] = useState("");
  const [wWhy, setWWhy] = useState("");
  const [wHow, setWHow] = useState("");
  const [sourceName, setSourceName] = useState("");
  const [sourceRole, setSourceRole] = useState("");
  const [sourceQuote, setSourceQuote] = useState("");
  const [reporter, setReporter] = useState("Tim Redaksi SD Inpres Nanaenoe");
  const [genMsg, setGenMsg] = useState("");

  async function loadPosts() {
    if (!db) {
      setLoading(false);
      return;
    }
    try {
      const q = query(collection(db, "posts"), orderBy("publishedAt", "desc"));
      const snap = await getDocs(q);
      setPosts(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title ?? ""),
            slug: String(data.slug ?? d.id),
            category: data.category ?? "kegiatan",
            excerpt: String(data.excerpt ?? ""),
            content: String(data.content ?? ""),
            coverDriveId: String(data.coverDriveId ?? ""),
            publishedAt: data.publishedAt?.toDate
              ? data.publishedAt.toDate().toISOString()
              : new Date().toISOString(),
            authorUid: String(data.authorUid ?? ""),
          };
        })
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setCategory("kegiatan");
    setExcerpt("");
    setContent("");
    setCoverDriveId("");
  }

  function startEdit(post: Post) {
    setEditingId(post.id);
    setTitle(post.title);
    setCategory(post.category);
    setExcerpt(post.excerpt);
    setContent(post.content);
    setCoverDriveId(post.coverDriveId);
  }

  async function handleCoverUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, 900, 0.8);
      setCoverDriveId(dataUrl);
    } finally {
      setUploadingCover(false);
      e.target.value = "";
    }
  }

  async function publishPostData(params: {
    postTitle: string;
    postCategory: PostCategory;
    postExcerpt: string;
    postContent: string;
    postCover: string;
  }) {
    if (!db) return;
    const generatedSlug = `${slugify(params.postTitle)}-${Date.now()
      .toString()
      .slice(-4)}`;

    await addDoc(collection(db, "posts"), {
      title: params.postTitle,
      slug: generatedSlug,
      category: params.postCategory,
      excerpt: params.postExcerpt,
      content: params.postContent,
      coverDriveId: params.postCover,
      publishedAt: serverTimestamp(),
      authorUid: auth?.currentUser?.uid ?? "admin",
    });

    if (autoPostFb) {
      try {
        const profileSnap = await getDoc(doc(db, "settings", "school_profile"));
        const profileData = profileSnap.exists()
          ? (profileSnap.data() as Partial<SchoolProfile>)
          : {};
        const pageId = profileData.fbPageId ?? "";
        const accessToken = profileData.fbPageAccessToken ?? "";

        if (!pageId || !accessToken) {
          setFbStatus(
            "Berita tersimpan! Untuk auto-post ke Facebook, isi Facebook Page ID & Token di menu Ringkasan & Profil (atau klik tombol Bagikan ke FB di bawah)."
          );
        } else {
          const token = await auth?.currentUser?.getIdToken();
          const articleUrl = `${window.location.origin}/berita/${generatedSlug}`;
          const fbRes = await fetch("/api/social/facebook", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({
              pageId,
              accessToken,
              message: `${params.postTitle}\n\n${params.postExcerpt}`,
              link: articleUrl,
              photoDataUrl: params.postCover.startsWith("data:image/")
                ? params.postCover
                : undefined,
            }),
          });
          const fbJson = await fbRes.json();
          if (fbRes.ok) {
            setFbStatus(
              "Berita berhasil diterbitkan & otomatis ter-posting ke Halaman Facebook!"
            );
          } else {
            setFbStatus(
              `Berita tersimpan, namun gagal auto-post FB: ${fbJson.error}`
            );
          }
        }
      } catch {
        setFbStatus(
          "Berita tersimpan, namun gagal menghubungi Facebook API."
        );
      }
    }
  }

  function handleGenerateOnly() {
    if (!wWhat.trim()) {
      setGenMsg("Isi minimal Judul / Nama Kegiatan (What) terlebih dahulu.");
      return;
    }
    const result = generateJournalisticNews({
      what: wWhat,
      who: wWho,
      when: wWhen,
      where: wWhere,
      why: wWhy,
      how: wHow,
      sourceName,
      sourceRole,
      sourceQuote,
      reporter,
    });
    setTitle(result.title);
    setExcerpt(result.excerpt);
    setContent(result.content);
    setGenMsg(
      "Berita gaya jurnalistik 5W+1H berhasil dibuat! Silakan cek pratinjau di bawah atau langsung klik Terbitkan Berita."
    );
  }

  async function handleGenerateAndPublish() {
    if (!db) return;
    if (!wWhat.trim()) {
      setGenMsg("Isi minimal Judul / Nama Kegiatan (What) terlebih dahulu.");
      return;
    }
    setSaving(true);
    setFbStatus("");
    setGenMsg("");
    try {
      const result = generateJournalisticNews({
        what: wWhat,
        who: wWho,
        when: wWhen,
        where: wWhere,
        why: wWhy,
        how: wHow,
        sourceName,
        sourceRole,
        sourceQuote,
        reporter,
      });

      await publishPostData({
        postTitle: result.title,
        postCategory: category,
        postExcerpt: result.excerpt,
        postContent: result.content,
        postCover: coverDriveId,
      });

      setWWhat("");
      setWWho("");
      setWWhen("");
      setWWhere("");
      setWWhy("");
      setWHow("");
      setSourceName("");
      setSourceRole("");
      setSourceQuote("");
      resetForm();
      setGenMsg("Berita 5W+1H beserta thumbnail berhasil dibuat dan langsung diterbitkan!");
      await loadPosts();
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    setFbStatus("");
    try {
      if (editingId) {
        await updateDoc(doc(db, "posts", editingId), {
          title,
          category,
          excerpt,
          content,
          coverDriveId,
        });
      } else {
        await publishPostData({
          postTitle: title,
          postCategory: category,
          postExcerpt: excerpt,
          postContent: content,
          postCover: coverDriveId,
        });
      }
      resetForm();
      await loadPosts();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!db) return;
    await deleteDoc(doc(db, "posts", id));
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }

  async function handleSeedDefaults() {
    if (!db) return;
    setSaving(true);
    try {
      for (const p of DEFAULT_POSTS) {
        await addDoc(collection(db, "posts"), {
          title: p.title,
          slug: p.slug,
          category: p.category,
          excerpt: p.excerpt,
          content: p.content,
          coverDriveId: p.coverDriveId,
          publishedAt: serverTimestamp(),
          authorUid: auth?.currentUser?.uid ?? "admin",
        });
      }
      await loadPosts();
    } finally {
      setSaving(false);
    }
  }

  const previewCover = coverDriveId ? getDriveImageUrl(coverDriveId) : "";

  return (
    <AdminAuthGuard>
      <div className="space-y-8">
        {/* Generator Berita Otomatis 5W+1H Gaya Jurnalistik */}
        {!editingId && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Newspaper className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-xl font-extrabold text-[#13315C]">
                    Buat Berita Otomatis (5W+1H Gaya Jurnalistik)
                  </h1>
                  <p className="text-xs text-slate-500">
                    Masukkan poin kegiatan, narasumber, dan tempat — sistem
                    otomatis menyusun berita jurnalistik siap terbit beserta
                    foto thumbnail.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGenerator((v) => !v)}
                className="text-xs font-bold text-[#13315C] hover:underline"
              >
                {showGenerator ? "Sembunyikan" : "Tampilkan Generator"}
              </button>
            </div>

            {showGenerator && (
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      What — Judul / Nama Kegiatan *
                    </label>
                    <input
                      type="text"
                      value={wWhat}
                      onChange={(e) => setWWhat(e.target.value)}
                      placeholder="Contoh: Peringatan Hari Guru Nasional Tahun 2026"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Who — Siapa Peserta / Pihak Terlibat
                    </label>
                    <input
                      type="text"
                      value={wWho}
                      onChange={(e) => setWWho(e.target.value)}
                      placeholder="Contoh: Kepala Sekolah, Dewan Guru, dan seluruh siswa"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      When — Hari, Tanggal &amp; Waktu
                    </label>
                    <input
                      type="text"
                      value={wWhen}
                      onChange={(e) => setWWhen(e.target.value)}
                      placeholder="Contoh: Senin, 25 November 2026 pukul 08.00 WITA"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Where — Tempat Kegiatan
                    </label>
                    <input
                      type="text"
                      value={wWhere}
                      onChange={(e) => setWWhere(e.target.value)}
                      placeholder="Contoh: Halaman SD Inpres Nanaenoe, Kec. Nanaet Duabesi"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Why — Tujuan Kegiatan
                    </label>
                    <input
                      type="text"
                      value={wWhy}
                      onChange={(e) => setWWhy(e.target.value)}
                      placeholder="Contoh: menumbuhkan semangat belajar dan cinta budaya"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      How — Jalannya Kegiatan
                    </label>
                    <input
                      type="text"
                      value={wHow}
                      onChange={(e) => setWHow(e.target.value)}
                      placeholder="Contoh: Diawali upacara bendera lalu pentas seni tari siswa"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Nama Narasumber
                    </label>
                    <input
                      type="text"
                      value={sourceName}
                      onChange={(e) => setSourceName(e.target.value)}
                      placeholder="Contoh: Paulus Seran, S.Pd"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Jabatan Narasumber
                    </label>
                    <input
                      type="text"
                      value={sourceRole}
                      onChange={(e) => setSourceRole(e.target.value)}
                      placeholder="Contoh: Kepala SD Inpres Nanaenoe"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Pewarta / Penulis
                    </label>
                    <input
                      type="text"
                      value={reporter}
                      onChange={(e) => setReporter(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Pernyataan / Kutipan Narasumber (Opsional)
                  </label>
                  <input
                    type="text"
                    value={sourceQuote}
                    onChange={(e) => setSourceQuote(e.target.value)}
                    placeholder="Contoh: Kami berharap kegiatan ini memotivasi anak-anak untuk terus berprestasi"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                {/* Kategori & Foto Thumbnail langsung di Generator */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Kategori Berita
                    </label>
                    <select
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as PostCategory)
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option value="kegiatan">Kegiatan</option>
                      <option value="pengumuman">Pengumuman</option>
                      <option value="artikel">Artikel</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Foto Thumbnail Berita (dari PC)
                    </label>
                    <div className="flex items-center gap-3">
                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#13315C] text-white text-xs font-bold hover:bg-[#0F2444]">
                        {uploadingCover ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Upload className="w-4 h-4" />
                        )}
                        <span>
                          {uploadingCover ? "Memproses..." : "Upload Thumbnail"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleCoverUpload}
                          disabled={uploadingCover}
                          className="hidden"
                        />
                      </label>
                      {previewCover && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={previewCover}
                          alt="Thumbnail"
                          className="w-16 h-10 rounded-lg object-cover border border-slate-200"
                        />
                      )}
                    </div>
                  </div>
                </div>

                {genMsg && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                    {genMsg}
                  </div>
                )}

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleGenerateOnly}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-sm hover:bg-amber-300 transition-colors"
                  >
                    <Wand2 className="w-4 h-4" />
                    <span>Generate Berita (Pratinjau &amp; Edit)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleGenerateAndPublish}
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B6B50] text-white font-bold text-sm hover:bg-[#14533e] disabled:opacity-60 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {saving
                        ? "Menerbitkan..."
                        : "Generate & Langsung Terbitkan"}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Form Tambah / Edit Berita */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h1 className="text-xl font-extrabold text-[#13315C]">
              {editingId
                ? "Edit Berita / Pengumuman"
                : "Tambah Berita / Pengumuman Baru"}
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
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Judul *
                </label>
                <input
                  type="text"
                  required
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
                  onChange={(e) => setCategory(e.target.value as PostCategory)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="pengumuman">Pengumuman</option>
                  <option value="kegiatan">Kegiatan</option>
                  <option value="artikel">Artikel</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Ringkasan Singkat *
              </label>
              <input
                type="text"
                required
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            {/* Upload Foto Cover langsung dari PC */}
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-2">
                Foto Cover Berita (Upload dari PC, Opsional)
              </label>
              <div className="flex flex-wrap items-center gap-4">
                <div className="w-28 h-20 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                  {previewCover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewCover}
                      alt="Cover Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-7 h-7 text-slate-400" />
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#13315C] text-white text-xs font-bold hover:bg-[#0F2444] transition-colors">
                    {uploadingCover ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    <span>
                      {uploadingCover ? "Memproses..." : "Pilih Foto dari PC"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      disabled={uploadingCover}
                      className="hidden"
                    />
                  </label>

                  {coverDriveId && (
                    <button
                      type="button"
                      onClick={() => setCoverDriveId("")}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Isi Artikel *
              </label>
              <textarea
                rows={5}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            {!editingId && (
              <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoPostFb}
                  onChange={(e) => setAutoPostFb(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600"
                />
                <Facebook className="w-4 h-4 text-blue-600" />
                <span className="font-medium">
                  Otomatis posting ke Halaman Facebook saat diterbitkan
                </span>
              </label>
            )}

            {fbStatus && (
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-medium">
                {fbStatus}
              </div>
            )}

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
                  : "Terbitkan Berita"}
              </span>
            </button>
          </form>
        </div>

        {/* Daftar Berita */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-bold text-[#13315C]">
              Daftar Berita di Firestore
            </h2>
            {posts.length === 0 && !loading && (
              <button
                type="button"
                onClick={handleSeedDefaults}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold hover:bg-amber-100"
              >
                <Sparkles className="w-4 h-4" />
                <span>Isi Berita Contoh Awal</span>
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex items-center gap-2 text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Memuat daftar berita...</span>
            </div>
          ) : posts.length === 0 ? (
            <p className="text-sm text-slate-500">
              Belum ada berita tersimpan di Firestore (halaman publik sementara
              menampilkan berita contoh bawaan).
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-[11px] font-bold uppercase text-[#1B6B50]">
                      {post.category}
                    </span>
                    <p className="font-semibold text-slate-800 text-sm">
                      {post.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                        `https://sdinpresnanaenoe.vercel.app/berita/${post.slug}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                      title="Bagikan ke Facebook"
                    >
                      <Facebook className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => startEdit(post)}
                      className="p-2 rounded-lg text-[#13315C] hover:bg-slate-100"
                      title="Edit"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(post.id)}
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
