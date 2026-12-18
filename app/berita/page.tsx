import PageHeader from "@/components/PageHeader";
import BeritaListClient from "@/components/BeritaListClient";
import { getPosts } from "@/lib/firestore-data";

export const dynamic = "force-dynamic";

export default async function BeritaPage() {
  const posts = await getPosts();

  return (
    <div>
      <PageHeader
        title="Berita & Kegiatan"
        subtitle="Informasi terbaru, pengumuman resmi, dan dokumentasi kegiatan SD Inpres Nanaenoe."
        breadcrumbs={[{ label: "Berita & Kegiatan" }]}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <BeritaListClient posts={posts} />
      </section>
    </div>
  );
}
