import PageHeader from "@/components/PageHeader";
import DriveGalleryGrid from "@/components/DriveGalleryGrid";
import { getGalleries } from "@/lib/firestore-data";

export const dynamic = "force-dynamic";

export default async function GaleriPage() {
  const albums = await getGalleries();

  return (
    <div>
      <PageHeader
        title="Galeri Kegiatan"
        subtitle="Dokumentasi foto dan video kegiatan belajar, upacara, Pramuka, serta pentas seni siswa SD Inpres Nanaenoe."
        breadcrumbs={[{ label: "Galeri" }]}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <DriveGalleryGrid albums={albums} />
      </section>
    </div>
  );
}
