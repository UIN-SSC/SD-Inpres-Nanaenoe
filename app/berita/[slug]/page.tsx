import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Tag } from "lucide-react";
import ShareButtons from "@/components/ShareButtons";
import { getPostBySlug } from "@/lib/firestore-data";
import { getDriveImageUrl } from "@/lib/gdrive-urls";

export const dynamic = "force-dynamic";

export default async function BeritaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const coverUrl = post.coverDriveId
    ? getDriveImageUrl(post.coverDriveId)
    : "";

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <Link
        href="/berita"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#13315C] hover:text-[#1B6B50] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Berita &amp; Kegiatan</span>
      </Link>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        {coverUrl && (
          <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverUrl}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#13315C]/10 text-[#13315C] font-bold uppercase">
              <Tag className="w-3.5 h-3.5" />
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(post.publishedAt).toLocaleDateString("id-ID", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 leading-tight">
            {post.title}
          </h1>

          <div className="border-t border-slate-100 pt-6 space-y-4 text-slate-700 leading-relaxed whitespace-pre-line">
            {post.content}
          </div>

          <ShareButtons title={post.title} slug={post.slug} />
        </div>
      </div>
    </article>
  );
}
