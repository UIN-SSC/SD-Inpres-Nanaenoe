"use client";

import { useEffect, useState } from "react";
import {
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
import type { ContactMessage, PpdbRegistration, PpdbStatus } from "@/lib/types";
import { Loader2, MailOpen, Trash2 } from "lucide-react";

export default function AdminPpdbPage() {
  const [registrations, setRegistrations] = useState<PpdbRegistration[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!db) {
        setLoading(false);
        return;
      }
      try {
        const [ppdbSnap, msgSnap] = await Promise.all([
          getDocs(
            query(
              collection(db, "ppdb_registrations"),
              orderBy("createdAt", "desc")
            )
          ),
          getDocs(
            query(collection(db, "messages"), orderBy("createdAt", "desc"))
          ),
        ]);

        setRegistrations(
          ppdbSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              studentName: String(data.studentName ?? ""),
              nik: String(data.nik ?? ""),
              birthDate: String(data.birthDate ?? ""),
              parentName: String(data.parentName ?? ""),
              phone: String(data.phone ?? ""),
              address: String(data.address ?? ""),
              status: (data.status as PpdbStatus) ?? "pending",
              createdAt: data.createdAt?.toDate
                ? data.createdAt.toDate().toLocaleDateString("id-ID")
                : "-",
            };
          })
        );

        setMessages(
          msgSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              senderName: String(data.senderName ?? ""),
              contact: String(data.contact ?? ""),
              subject: String(data.subject ?? ""),
              body: String(data.body ?? ""),
              isRead: Boolean(data.isRead),
              createdAt: data.createdAt?.toDate
                ? data.createdAt.toDate().toLocaleDateString("id-ID")
                : "-",
            };
          })
        );
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function updatePpdbStatus(id: string, status: PpdbStatus) {
    if (!db) return;
    await updateDoc(doc(db, "ppdb_registrations", id), { status });
    setRegistrations((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
  }

  async function markMessageRead(id: string) {
    if (!db) return;
    await updateDoc(doc(db, "messages", id), { isRead: true });
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isRead: true } : m))
    );
  }

  async function deletePpdb(id: string) {
    if (!db) return;
    await deleteDoc(doc(db, "ppdb_registrations", id));
    setRegistrations((prev) => prev.filter((item) => item.id !== id));
  }

  async function deleteMessage(id: string) {
    if (!db) return;
    await deleteDoc(doc(db, "messages", id));
    setMessages((prev) => prev.filter((m) => m.id !== id));
  }

  return (
    <AdminAuthGuard>
      <div className="space-y-8">
        {/* Data Pendaftar PPDB */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <h1 className="text-xl font-extrabold text-[#13315C] mb-4">
            Data Pendaftar PPDB
          </h1>

          {loading ? (
            <div className="flex items-center gap-2 text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Memuat data...</span>
            </div>
          ) : registrations.length === 0 ? (
            <p className="text-sm text-slate-500">
              Belum ada pendaftar PPDB yang masuk.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-3 pr-4">Calon Siswa</th>
                    <th className="py-3 pr-4">NIK</th>
                    <th className="py-3 pr-4">Orang Tua / WA</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {registrations.map((reg) => (
                    <tr key={reg.id}>
                      <td className="py-3 pr-4">
                        <p className="font-bold text-slate-900">
                          {reg.studentName}
                        </p>
                        <p className="text-xs text-slate-500">
                          Lahir: {reg.birthDate}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-xs font-mono text-slate-600">
                        {reg.nik}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="text-slate-800">{reg.parentName}</p>
                        <p className="text-xs text-slate-500">{reg.phone}</p>
                      </td>
                      <td className="py-3 pr-4">
                        <select
                          value={reg.status}
                          onChange={(e) =>
                            updatePpdbStatus(
                              reg.id,
                              e.target.value as PpdbStatus
                            )
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
                        >
                          <option value="pending">Pending</option>
                          <option value="verified">Terverifikasi</option>
                          <option value="accepted">Diterima</option>
                        </select>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => deletePpdb(reg.id)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                          title="Hapus Pendaftar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pesan Masuk Kontak */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <h2 className="text-lg font-bold text-[#13315C] mb-4">
            Pesan Masuk (Halaman Kontak)
          </h2>

          {messages.length === 0 ? (
            <p className="text-sm text-slate-500">
              Belum ada pesan masuk dari pengunjung.
            </p>
          ) : (
            <div className="space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-4 rounded-2xl border ${
                    msg.isRead
                      ? "bg-slate-50 border-slate-200"
                      : "bg-amber-50/60 border-amber-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-bold text-slate-900 text-sm">
                        {msg.subject}
                      </p>
                      <p className="text-xs text-slate-500">
                        Dari: {msg.senderName} ({msg.contact}) • {msg.createdAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {!msg.isRead && (
                        <button
                          type="button"
                          onClick={() => markMessageRead(msg.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#13315C] text-white text-xs font-semibold"
                        >
                          <MailOpen className="w-3.5 h-3.5" />
                          <span>Tandai Dibaca</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteMessage(msg.id)}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                        title="Hapus Pesan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 mt-2">{msg.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminAuthGuard>
  );
}
