"use client";

import { useState, type FormEvent } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { CheckCircle2, Loader2, Send } from "lucide-react";

export default function PpdbFormClient() {
  const [form, setForm] = useState({
    studentName: "",
    nik: "",
    birthDate: "",
    parentName: "",
    phone: "",
    address: "",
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
        await addDoc(collection(db, "ppdb_registrations"), {
          ...form,
          status: "pending",
          createdAt: serverTimestamp(),
        });
      }
      setSubmitted(true);
      setForm({
        studentName: "",
        nik: "",
        birthDate: "",
        parentName: "",
        phone: "",
        address: "",
      });
    } catch {
      setError(
        "Terjadi kendala saat mengirim formulir. Silakan coba lagi atau hubungi WhatsApp admin sekolah."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-8 text-center space-y-4">
        <CheckCircle2 className="w-14 h-14 text-[#1B6B50] mx-auto" />
        <h3 className="text-xl font-bold text-[#13315C]">
          Pendaftaran Awal Berhasil Dikirim!
        </h3>
        <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
          Data calon peserta didik telah kami terima dengan status{" "}
          <strong>Menunggu Verifikasi</strong>. Silakan membawa berkas fisik
          (KK, Akta Kelahiran, dan KTP Orang Tua) ke sekolah untuk proses
          verifikasi.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="px-5 py-2.5 rounded-xl bg-[#13315C] text-white text-sm font-bold hover:bg-[#0F2444]"
        >
          Daftarkan Siswa Lain
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Nama Lengkap Calon Siswa *
          </label>
          <input
            type="text"
            required
            value={form.studentName}
            onChange={(e) => setForm({ ...form, studentName: e.target.value })}
            placeholder="Contoh: Yohanes Mau"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#13315C]/25"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            NIK Calon Siswa (16 Digit) *
          </label>
          <input
            type="text"
            required
            minLength={16}
            maxLength={16}
            value={form.nik}
            onChange={(e) => setForm({ ...form, nik: e.target.value })}
            placeholder="5304xxxxxxxxxxxx"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#13315C]/25"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Tanggal Lahir *
          </label>
          <input
            type="date"
            required
            value={form.birthDate}
            onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#13315C]/25"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Nama Orang Tua / Wali *
          </label>
          <input
            type="text"
            required
            value={form.parentName}
            onChange={(e) => setForm({ ...form, parentName: e.target.value })}
            placeholder="Nama Ayah / Ibu / Wali"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#13315C]/25"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
          Nomor WhatsApp / Telepon Aktif *
        </label>
        <input
          type="tel"
          required
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          placeholder="0812xxxxxxxx"
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#13315C]/25"
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
          Alamat Lengkap *
        </label>
        <textarea
          required
          rows={3}
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          placeholder="Dusun, Desa Nanaenoe, Kecamatan Nanaet Duabesi..."
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#13315C]/25"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1B6B50] text-white font-bold text-sm hover:bg-[#14533e] disabled:opacity-60 transition-colors"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Mengirim Data...</span>
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            <span>Kirim Pendaftaran PPDB</span>
          </>
        )}
      </button>
    </form>
  );
}
