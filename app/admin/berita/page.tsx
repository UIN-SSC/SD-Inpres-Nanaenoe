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
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import AdminAuthGuard from "@/components/AdminAuthGuard";
import type { Post, PostCategory } from "@/lib/types";
import { Plus, Trash2, Loader2 } from "lucide-react";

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

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<PostCategory>("kegiatan");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [coverDriveId, setCoverDriveId] = useState("");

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

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    try {
      await addDoc(collection(db, "posts"), {
        title,
        slug: `${slugify(title)}-${Date.now().toString().slice(-4)}`,
        category,
        excerpt,
        content,
        coverDriveId,
        publishedAt: serverTimestamp(),
        authorUid: auth?.currentUser?.uid ?? "admin",
      });
      setTitle("");
      setExcerpt("");
      setContent("");
      setCoverDriveId("");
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

  return (
    <AdminAuthGuard>
      <div className="space-y-8">
        {/* Form Tambah Berita */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <h1 className="text-xl font-extrabold text-[#13315C] mb-4">
            Tambah Berita / Pengumuman Baru
          </h1>
          <form onSubmit={handleCreate} className="space-y-4">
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

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                ID File Cover Google Drive (Opsional)
              </label>
              <input
                type="text"
                value={coverDriveId}
                onChange={(e) => setCoverDriveId(e.target.value)}
                placeholder="Contoh: 1A2B3C4D5E..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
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

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B6B50] text-white font-bold text-sm hover:bg-[#14533e] disabled:opacity-60"
            >
              <Plus className="w-4 h-4" />
              <span>{saving ? "Menerbitkan..." : "Terbitkan Berita"}</span>
            </button>
          </form>
        </div>

        {/* Daftar Berita */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <h2 className="text-lg font-bold text-[#13315C] mb-4">
            Daftar Berita di Firestore
          </h2>
          {loading ? (
            <div className="flex items-center gap-2 text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Memuat daftar berita...</span>
            </div>
          ) : posts.length === 0 ? (
            <p className="text-sm text-slate-500">
              Belum ada berita tersimpan di Firestore.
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
                  <button
                    type="button"
                    onClick={() => handleDelete(post.id)}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminAuthGuard>
  );
}
