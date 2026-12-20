"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import AdminAuthGuard from "@/components/AdminAuthGuard";
import {
  DEFAULT_ACADEMIC_AGENDA,
  DEFAULT_FACILITIES,
  DEFAULT_ORG_UNITS,
} from "@/lib/default-data";
import { compressImageToDataUrl } from "@/lib/image-upload";
import type {
  AgendaItem,
  FacilityItem,
  OrgLevel,
  OrgUnit,
  SchoolProfile,
} from "@/lib/types";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Edit3,
  Loader2,
  Network,
  Plus,
  Save,
  Trash2,
  Upload,
  UserCheck,
  X,
} from "lucide-react";

export default function AdminProfilSubmenuPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  // Struktur Organisasi
  const [committeeLabel, setCommitteeLabel] = useState(
    "Komite Sekolah (Mitra Strategis)"
  );
  const [orgUnits, setOrgUnits] = useState<OrgUnit[]>(DEFAULT_ORG_UNITS);
  const [orgFooterTitle, setOrgFooterTitle] = useState(
    "Wali Kelas I – VI & Guru Mata Pelajaran"
  );
  const [orgFooterDesc, setOrgFooterDesc] = useState(
    "Setiap rombongan belajar didampingi oleh wali kelas serta guru Pendidikan Agama dan PJOK yang berkoordinasi langsung dengan orang tua/wali murid."
  );

  // Sarana & Prasarana
  const [facilities, setFacilities] = useState<FacilityItem[]>(DEFAULT_FACILITIES);

  // Agenda Kalender Akademik
  const [agenda, setAgenda] = useState<AgendaItem[]>(DEFAULT_ACADEMIC_AGENDA);

  // Form states for OrgUnit
  const [editOrgId, setEditOrgId] = useState<string | null>(null);
  const [orgLevel, setOrgLevel] = useState<OrgLevel>("wali");
  const [orgTitle, setOrgTitle] = useState("");
  const [orgPersonName, setOrgPersonName] = useState("");
  const [orgPhotoDataUrl, setOrgPhotoDataUrl] = useState("");
  const [uploadingOrgPhoto, setUploadingOrgPhoto] = useState(false);
  const [orgDesc, setOrgDesc] = useState("");

  // Form states for Facility
  const [editFacId, setEditFacId] = useState<string | null>(null);
  const [facName, setFacName] = useState("");
  const [facDesc, setFacDesc] = useState("");

  // Form states for Agenda
  const [editAgendaId, setEditAgendaId] = useState<string | null>(null);
  const [agPeriod, setAgPeriod] = useState("");
  const [agEvent, setAgEvent] = useState("");
  const [agNote, setAgNote] = useState("");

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
          if (data.committeeLabel) setCommitteeLabel(data.committeeLabel);
          if (data.orgUnits?.length) setOrgUnits(data.orgUnits);
          if (data.orgFooterTitle) setOrgFooterTitle(data.orgFooterTitle);
          if (data.orgFooterDesc) setOrgFooterDesc(data.orgFooterDesc);
          if (data.facilities?.length) setFacilities(data.facilities);
          if (data.academicAgenda?.length) setAgenda(data.academicAgenda);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function saveToFirestore(patch: Partial<SchoolProfile>, message: string) {
    if (!db) return;
    setSaving(true);
    setSavedMsg("");
    try {
      await setDoc(doc(db, "settings", "school_profile"), patch, { merge: true });
      setSavedMsg(message);
    } finally {
      setSaving(false);
    }
  }

  // --- Organisasi Handlers ---
  async function handleSaveOrgHeader(e: FormEvent) {
    e.preventDefault();
    await saveToFirestore(
      { committeeLabel, orgFooterTitle, orgFooterDesc, orgUnits },
      "Pengaturan Struktur Organisasi berhasil disimpan."
    );
  }

  async function handleOrgPhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingOrgPhoto(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, 400, 0.82);
      setOrgPhotoDataUrl(dataUrl);
    } finally {
      setUploadingOrgPhoto(false);
      e.target.value = "";
    }
  }

  async function handleOrgUnitSubmit(e: FormEvent) {
    e.preventDefault();
    if (!orgTitle.trim()) return;
    let next: OrgUnit[];
    if (editOrgId) {
      next = orgUnits.map((u) =>
        u.id === editOrgId
          ? {
              ...u,
              level: orgLevel,
              title: orgTitle,
              personName: orgPersonName,
              photoDataUrl: orgPhotoDataUrl,
              desc: orgDesc,
            }
          : u
      );
    } else {
      next = [
        ...orgUnits,
        {
          id: `org-${Date.now()}`,
          level: orgLevel,
          title: orgTitle,
          personName: orgPersonName,
          photoDataUrl: orgPhotoDataUrl,
          desc: orgDesc,
        },
      ];
    }
    setOrgUnits(next);
    setEditOrgId(null);
    setOrgLevel("wali");
    setOrgTitle("");
    setOrgPersonName("");
    setOrgPhotoDataUrl("");
    setOrgDesc("");
    await saveToFirestore(
      { orgUnits: next },
      "Bidang Struktur Organisasi berhasil disimpan."
    );
  }

  async function handleDeleteOrgUnit(id: string) {
    const next = orgUnits.filter((u) => u.id !== id);
    setOrgUnits(next);
    if (editOrgId === id) {
      setEditOrgId(null);
      setOrgTitle("");
      setOrgPersonName("");
      setOrgPhotoDataUrl("");
      setOrgDesc("");
    }
    await saveToFirestore(
      { orgUnits: next },
      "Bidang Struktur Organisasi berhasil dihapus."
    );
  }

  // --- Sarana Handlers ---
  async function handleFacSubmit(e: FormEvent) {
    e.preventDefault();
    if (!facName.trim()) return;
    let next: FacilityItem[];
    if (editFacId) {
      next = facilities.map((f) =>
        f.id === editFacId ? { ...f, name: facName, desc: facDesc } : f
      );
    } else {
      next = [
        ...facilities,
        { id: `fac-${Date.now()}`, name: facName, desc: facDesc },
      ];
    }
    setFacilities(next);
    setEditFacId(null);
    setFacName("");
    setFacDesc("");
    await saveToFirestore(
      { facilities: next },
      "Data Sarana & Prasarana berhasil disimpan."
    );
  }

  async function handleDeleteFac(id: string) {
    const next = facilities.filter((f) => f.id !== id);
    setFacilities(next);
    if (editFacId === id) {
      setEditFacId(null);
      setFacName("");
      setFacDesc("");
    }
    await saveToFirestore(
      { facilities: next },
      "Item Sarana & Prasarana berhasil dihapus."
    );
  }

  // --- Agenda Kalender Handlers ---
  async function handleAgendaSubmit(e: FormEvent) {
    e.preventDefault();
    if (!agPeriod.trim() || !agEvent.trim()) return;
    let next: AgendaItem[];
    if (editAgendaId) {
      next = agenda.map((a) =>
        a.id === editAgendaId
          ? { ...a, period: agPeriod, event: agEvent, note: agNote }
          : a
      );
    } else {
      next = [
        ...agenda,
        {
          id: `ag-${Date.now()}`,
          period: agPeriod,
          event: agEvent,
          note: agNote,
        },
      ];
    }
    setAgenda(next);
    setEditAgendaId(null);
    setAgPeriod("");
    setAgEvent("");
    setAgNote("");
    await saveToFirestore(
      { academicAgenda: next },
      "Agenda Kalender Akademik berhasil disimpan."
    );
  }

  async function handleDeleteAgenda(id: string) {
    const next = agenda.filter((a) => a.id !== id);
    setAgenda(next);
    if (editAgendaId === id) {
      setEditAgendaId(null);
      setAgPeriod("");
      setAgEvent("");
      setAgNote("");
    }
    await saveToFirestore(
      { academicAgenda: next },
      "Agenda Kalender Akademik berhasil dihapus."
    );
  }

  return (
    <AdminAuthGuard>
      <div className="space-y-8">
        {savedMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{savedMsg}</span>
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 flex items-center gap-2 text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Memuat data submenu...</span>
          </div>
        ) : (
          <>
            {/* 1. Struktur Organisasi */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Network className="w-5 h-5 text-[#13315C]" />
                  <div>
                    <h1 className="text-xl font-extrabold text-[#13315C]">
                      Kelola Struktur Organisasi
                    </h1>
                    <p className="text-xs text-slate-500">
                      Kepala Sekolah mengikuti pengaturan Profil. Anda dapat
                      mengedit nama, foto dari PC, &amp; posisi tiap jabatan.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    setOrgUnits(DEFAULT_ORG_UNITS);
                    await saveToFirestore(
                      { orgUnits: DEFAULT_ORG_UNITS },
                      "Bagan Struktur Organisasi berhasil disetel ke bagan standar sekolah."
                    );
                  }}
                  className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold hover:bg-amber-100"
                >
                  Muat Bagan Standar Sekolah
                </button>
              </div>

              <form onSubmit={handleSaveOrgHeader} className="space-y-3 border-b border-slate-100 pb-6">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Label Mitra / Komite Sekolah
                  </label>
                  <input
                    type="text"
                    value={committeeLabel}
                    onChange={(e) => setCommitteeLabel(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Judul Kotak Bawah (Wali Kelas)
                    </label>
                    <input
                      type="text"
                      value={orgFooterTitle}
                      onChange={(e) => setOrgFooterTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Keterangan Kotak Bawah
                    </label>
                    <input
                      type="text"
                      value={orgFooterDesc}
                      onChange={(e) => setOrgFooterDesc(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#13315C] text-white text-xs font-bold hover:bg-[#0F2444] disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Komite &amp; Keterangan</span>
                </button>
              </form>

              <form onSubmit={handleOrgUnitSubmit} className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase text-slate-600">
                    {editOrgId
                      ? "Edit Bidang / Urusan Organisasi"
                      : "Tambah Bidang / Urusan Baru"}
                  </p>
                  {editOrgId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditOrgId(null);
                        setOrgTitle("");
                        setOrgPersonName("");
                        setOrgPhotoDataUrl("");
                        setOrgDesc("");
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Batal</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={orgLevel}
                    onChange={(e) => setOrgLevel(e.target.value as OrgLevel)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="komite">Ketua Komite</option>
                    <option value="staf">Bendahara / Operator</option>
                    <option value="perpus">Kepala Perpus</option>
                    <option value="wali">Wali Kelas I – VI</option>
                    <option value="mapel">Guru Mapel / PJOK</option>
                    <option value="bawah">Siswa / Penjaga / Masyarakat</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Nama Jabatan (Contoh: Wali Kelas I)"
                    value={orgTitle}
                    onChange={(e) => setOrgTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Nama Petugas / Guru (Opsional)"
                    value={orgPersonName}
                    onChange={(e) => setOrgPersonName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                    {orgPhotoDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={orgPhotoDataUrl}
                        alt="Preview"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <UserCheck className="w-6 h-6 text-slate-400" />
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#13315C] text-white text-xs font-bold hover:bg-[#0F2444] transition-colors">
                      {uploadingOrgPhoto ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {uploadingOrgPhoto
                          ? "Memproses..."
                          : "Pilih Foto dari PC"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleOrgPhotoUpload}
                        disabled={uploadingOrgPhoto}
                        className="hidden"
                      />
                    </label>
                    {orgPhotoDataUrl && (
                      <button
                        type="button"
                        onClick={() => setOrgPhotoDataUrl("")}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus Foto</span>
                      </button>
                    )}
                  </div>
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Tugas & tanggung jawab bidang..."
                  value={orgDesc}
                  onChange={(e) => setOrgDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B6B50] text-white text-xs font-bold hover:bg-[#14533e] disabled:opacity-60"
                >
                  <Plus className="w-4 h-4" />
                  <span>{editOrgId ? "Simpan Perubahan" : "Tambah Bidang"}</span>
                </button>
              </form>

              <div className="divide-y divide-slate-100">
                {orgUnits.map((u) => (
                  <div
                    key={u.id}
                    className="py-3 flex items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-full overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                        {u.photoDataUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={u.photoDataUrl}
                            alt={u.personName || u.title}
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <UserCheck className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-sm text-slate-900">
                          {u.title}
                        </p>
                        {u.personName && (
                          <p className="text-xs font-semibold text-[#1B6B50]">
                            {u.personName}
                          </p>
                        )}
                        <p className="text-xs text-slate-500 mt-0.5">{u.desc}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditOrgId(u.id);
                          setOrgLevel(u.level || "wali");
                          setOrgTitle(u.title);
                          setOrgPersonName(u.personName || "");
                          setOrgPhotoDataUrl(u.photoDataUrl || "");
                          setOrgDesc(u.desc);
                        }}
                        className="p-2 rounded-lg text-[#13315C] hover:bg-slate-100"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteOrgUnit(u.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Sarana & Prasarana */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-5 h-5 text-[#1B6B50]" />
                <h2 className="text-xl font-extrabold text-[#13315C]">
                  Kelola Sarana &amp; Prasarana
                </h2>
              </div>

              <form onSubmit={handleFacSubmit} className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase text-slate-600">
                    {editFacId
                      ? "Edit Sarana & Prasarana"
                      : "Tambah Sarana & Prasarana"}
                  </p>
                  {editFacId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditFacId(null);
                        setFacName("");
                        setFacDesc("");
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Batal</span>
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  required
                  placeholder="Nama Fasilitas (Contoh: Perpustakaan Sekolah)"
                  value={facName}
                  onChange={(e) => setFacName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Deskripsi singkat fasilitas..."
                  value={facDesc}
                  onChange={(e) => setFacDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B6B50] text-white text-xs font-bold hover:bg-[#14533e] disabled:opacity-60"
                >
                  <Plus className="w-4 h-4" />
                  <span>{editFacId ? "Simpan Perubahan" : "Tambah Fasilitas"}</span>
                </button>
              </form>

              <div className="divide-y divide-slate-100">
                {facilities.map((f) => (
                  <div
                    key={f.id}
                    className="py-3 flex items-start justify-between gap-4"
                  >
                    <div>
                      <p className="font-bold text-sm text-slate-900">
                        {f.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">{f.desc}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditFacId(f.id);
                          setFacName(f.name);
                          setFacDesc(f.desc);
                        }}
                        className="p-2 rounded-lg text-[#13315C] hover:bg-slate-100"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFac(f.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Agenda Kalender Akademik */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-5 h-5 text-amber-600" />
                <h2 className="text-xl font-extrabold text-[#13315C]">
                  Kelola Agenda Kalender Akademik
                </h2>
              </div>

              <form onSubmit={handleAgendaSubmit} className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase text-slate-600">
                    {editAgendaId ? "Edit Agenda" : "Tambah Agenda Baru"}
                  </p>
                  {editAgendaId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditAgendaId(null);
                        setAgPeriod("");
                        setAgEvent("");
                        setAgNote("");
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Batal</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Bulan / Periode (Juli 2026)"
                    value={agPeriod}
                    onChange={(e) => setAgPeriod(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Nama Kegiatan *"
                    value={agEvent}
                    onChange={(e) => setAgEvent(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Catatan Tanggal (Minggu ke-2)"
                    value={agNote}
                    onChange={(e) => setAgNote(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#13315C] text-white text-xs font-bold hover:bg-[#0F2444] disabled:opacity-60"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {editAgendaId ? "Simpan Perubahan" : "Tambah Agenda"}
                  </span>
                </button>
              </form>

              <div className="divide-y divide-slate-100">
                {agenda.map((a) => (
                  <div
                    key={a.id}
                    className="py-3 flex items-start justify-between gap-4"
                  >
                    <div>
                      <p className="font-bold text-sm text-slate-900">
                        [{a.period}] {a.event}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">{a.note}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditAgendaId(a.id);
                          setAgPeriod(a.period);
                          setAgEvent(a.event);
                          setAgNote(a.note);
                        }}
                        className="p-2 rounded-lg text-[#13315C] hover:bg-slate-100"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteAgenda(a.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </AdminAuthGuard>
  );
}
