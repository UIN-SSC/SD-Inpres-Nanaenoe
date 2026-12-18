import PageHeader from "@/components/PageHeader";
import KontakFormClient from "@/components/KontakFormClient";
import { getSchoolProfile } from "@/lib/firestore-data";
import { Clock, Mail, MapPin, Phone } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function KontakPage() {
  const profile = await getSchoolProfile();

  return (
    <div>
      <PageHeader
        title="Kontak & Lokasi"
        subtitle="Hubungi pihak sekolah untuk informasi akademik, PPDB, atau keperluan administrasi lainnya."
        breadcrumbs={[{ label: "Kontak" }]}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Info Kontak */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
              <h2 className="text-xl font-bold text-[#13315C]">
                Informasi Kontak Resmi
              </h2>

              <div className="space-y-4 text-sm text-slate-700">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#1B6B50] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-900">Alamat Sekolah</p>
                    <p className="text-slate-600">{profile.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#1B6B50] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-900">WhatsApp Admin</p>
                    <a
                      href={`https://wa.me/${profile.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#13315C] hover:underline font-medium"
                    >
                      +{profile.whatsapp}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#1B6B50] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-900">Email Resmi</p>
                    <a
                      href={`mailto:${profile.email}`}
                      className="text-[#13315C] hover:underline font-medium"
                    >
                      {profile.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#1B6B50] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-900">Jam Operasional</p>
                    <p className="text-slate-600">
                      {profile.operatingHours ?? "Senin – Sabtu, 07.00 – 13.00 WITA"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form Pesan */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
              <h2 className="text-xl font-bold text-[#13315C] mb-1">
                Kirim Pesan ke Sekolah
              </h2>
              <p className="text-sm text-slate-500 mb-6">
                Pesan Anda akan langsung masuk ke dashboard admin sekolah.
              </p>
              <KontakFormClient />
            </div>
          </div>
        </div>

        {/* Peta Google Maps */}
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="h-80 w-full">
            <iframe
              title={`Peta Lokasi ${profile.schoolName}`}
              src={
                profile.mapsEmbedUrl ??
                "https://www.google.com/maps?q=SDI+Nanaenoe,+PX4R%2BFC7,+Nanaenoe,+Kec.+Nanaet+Dubesi,+Kabupaten+Belu,+Nusa+Tenggara+Tim.&output=embed"
              }
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600">
              Titik Lokasi: <strong>SDI Nanaenoe (PX4R+FC7, Nanaenoe, Kec. Nanaet Duabesi, Kab. Belu)</strong>
            </p>
            <a
              href="https://www.google.com/maps/search/?api=1&query=SDI+Nanaenoe,+PX4R%2BFC7,+Nanaenoe,+Kec.+Nanaet+Dubesi,+Kabupaten+Belu,+Nusa+Tenggara+Tim."
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-[#13315C] hover:underline"
            >
              Buka Rute di Google Maps →
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
