"use client";

import { useState, type FormEvent } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { CheckCircle2, Loader2, Send } from "lucide-react";

export default function KontakFormClient() {
  const [form, setForm] = useState({
    senderName: "",
    contact: "",
    subject: "",
    body: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (isFirebaseConfigured && db) {
        await addDoc(collection(db, "messages"), {
          ...form,
          isRead: false,
          createdAt: serverTimestamp(),
        });
      }
      setSubmitted(true);
      setForm({ senderName: "", contact: "", subject: "", body: "" });
    } catch {
      setError("Gagal mengirim pesan. Silakan coba beberapa saat lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 text-center space-y-3">
        <CheckCircle2 className="w-12 h-12 text-[#1B6B50] mx-auto" />
        <h3 className="text-lg font-bold text-[#13315C]">
          Pesan Anda Telah Terkirim
        </h3>
        <p className="text-sm text-slate-600">
          Terima kasih telah menghubungi SD Inpres Nanaenoe. Admin sekolah akan
          segera merespons melalui kontak yang Anda cantumkan.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="px-4 py-2 rounded-xl bg-[#13315C] text-white text-xs font-bold"
        >
          Kirim Pesan Lain
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Nama Lengkap *
          </label>
          <input
            type="text"
            required
            value={form.senderName}
            onChange={(e) => setForm({ ...form, senderName: e.target.value })}
            placeholder="Nama Anda"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#13315C]/25"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Email atau No. WhatsApp *
          </label>
          <input
            type="text"
            required
            value={form.contact}
            onChange={(e) => setForm({ ...form, contact: e.target.value })}
            placeholder="0812xxx / email@domain.com"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#13315C]/25"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
          Subjek Pesan *
        </label>
        <input
          type="text"
          required
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
          placeholder="Contoh: Informasi Pendaftaran Siswa Pindahan"
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#13315C]/25"
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
          Isi Pesan *
        </label>
        <textarea
          required
          rows={4}
          value={form.body}
          onChange={(e) => setForm({ ...form, body: e.target.value })}
          placeholder="Tuliskan pertanyaan atau pesan Anda di sini..."
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#13315C]/25"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#13315C] text-white font-bold text-sm hover:bg-[#0F2444] disabled:opacity-60 transition-colors"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Mengirim...</span>
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            <span>Kirim Pesan</span>
          </>
        )}
      </button>
    </form>
  );
}
