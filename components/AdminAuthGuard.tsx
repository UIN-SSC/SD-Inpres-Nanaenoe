"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import {
  LayoutDashboard,
  Newspaper,
  Image as ImageIcon,
  Users,
  UserCheck,
  FileText,
  Trophy,
  Network,
  ExternalLink,
  LogOut,
  ShieldCheck,
  Loader2,
  AlertTriangle,
} from "lucide-react";

interface AdminAuthGuardProps {
  children: ReactNode;
}

const ADMIN_NAV = [
  { href: "/admin", label: "Ringkasan & Profil", icon: LayoutDashboard },
  { href: "/admin/profil-submenu", label: "Struktur, Sarana & Kalender", icon: Network },
  { href: "/admin/berita", label: "Berita & Agenda", icon: Newspaper },
  { href: "/admin/guru", label: "Data Guru & Staf", icon: UserCheck },
  { href: "/admin/akademik", label: "Kurikulum, Prestasi & Ekskul", icon: Trophy },
  { href: "/admin/dokumen", label: "Dokumen & PDF", icon: FileText },
  { href: "/admin/galeri", label: "Galeri & Drive", icon: ImageIcon },
  { href: "/admin/ppdb", label: "PPDB & Pesan", icon: Users },
];

export default function AdminAuthGuard({ children }: AdminAuthGuardProps) {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  async function handleEmailLogin(e: FormEvent) {
    e.preventDefault();
    if (!auth) return;
    setAuthError("");
    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch {
      setAuthError("Email atau kata sandi tidak valid.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleLogin() {
    if (!auth) return;
    setAuthError("");
    setSubmitting(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch {
      setAuthError("Gagal masuk dengan akun Google.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    if (!auth) return;
    await signOut(auth);
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center gap-2 text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>Memeriksa sesi admin...</span>
      </div>
    );
  }

  if (!isFirebaseConfigured) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-amber-50 border border-amber-200 rounded-3xl p-8 space-y-4">
          <div className="flex items-center gap-3 text-amber-800">
            <AlertTriangle className="w-7 h-7 shrink-0" />
            <h1 className="text-xl font-bold">
              Firebase Belum Dikonfigurasi
            </h1>
          </div>
          <p className="text-sm text-amber-950 leading-relaxed">
            Dashboard admin membutuhkan konfigurasi{" "}
            <code>NEXT_PUBLIC_FIREBASE_*</code> pada file <code>.env.local</code>{" "}
            (atau Environment Variables di Vercel) agar login Firebase
            Authentication dan penyimpanan Cloud Firestore dapat berjalan.
          </p>
          <Link
            href="/"
            className="inline-block px-4 py-2 rounded-xl bg-[#13315C] text-white text-xs font-bold"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#13315C] text-amber-300 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-extrabold text-[#13315C]">
              Login Admin Sekolah
            </h1>
            <p className="text-xs text-slate-500">
              Masuk untuk mengelola berita, galeri Drive, profil, dan data PPDB
              SD Inpres Nanaenoe.
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {authError}
            </div>
          )}

          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Email Admin
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@sdinpresnanaenoe.sch.id"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#13315C]/25"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Kata Sandi
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#13315C]/25"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-[#13315C] text-white font-bold text-sm hover:bg-[#0F2444] disabled:opacity-60"
            >
              {submitting ? "Memproses..." : "Masuk dengan Email"}
            </button>
          </form>

          <div className="relative text-center">
            <span className="bg-white px-2 text-xs text-slate-400 relative z-10">
              atau
            </span>
            <div className="absolute inset-x-0 top-1/2 border-t border-slate-200" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={submitting}
            className="w-full py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-semibold text-sm transition-colors"
          >
            Masuk dengan Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Admin */}
        <aside className="lg:w-64 shrink-0 space-y-4 lg:sticky lg:top-28 lg:self-start">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Masuk sebagai
            </p>
            <p className="text-sm font-bold text-[#13315C] truncate">
              {user.email}
            </p>
          </div>

          <nav className="bg-white rounded-2xl border border-slate-200 p-2 shadow-xs flex lg:flex-col overflow-x-auto lg:overflow-visible gap-1.5 lg:gap-1">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? "bg-[#13315C] text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#1B6B50] hover:bg-emerald-50 whitespace-nowrap shrink-0 transition-colors lg:mt-2"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Lihat Website Publik</span>
            </Link>

            <a
              href="https://sp.datadik.kemendikdasmen.go.id/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#13315C] hover:bg-slate-100 whitespace-nowrap shrink-0 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Manajemen Dapodik</span>
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 whitespace-nowrap shrink-0 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </nav>
        </aside>

        {/* Content */}
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
