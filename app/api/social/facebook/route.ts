import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, isFirebaseAdminConfigured } from "@/lib/firebase-admin";

export async function POST(request: NextRequest) {
  if (isFirebaseAdminConfigured) {
    const decoded = await verifyAdminToken(request.headers.get("authorization"));
    if (!decoded) {
      return NextResponse.json(
        { error: "Akses ditolak. Token admin tidak valid." },
        { status: 401 }
      );
    }
  }

  try {
    const body = await request.json();
    const { pageId, accessToken, message, link, photoDataUrl } = body as {
      pageId?: string;
      accessToken?: string;
      message?: string;
      link?: string;
      photoDataUrl?: string;
    };

    if (!pageId || !accessToken) {
      return NextResponse.json(
        {
          error:
            "Facebook Page ID dan Page Access Token belum diisi di Pengaturan Media Sosial (/admin).",
        },
        { status: 400 }
      );
    }

    // Jika ada foto base64 dari PC, unggah sebagai foto ke Halaman Facebook
    if (photoDataUrl && photoDataUrl.startsWith("data:image/")) {
      const base64Data = photoDataUrl.split(",")[1];
      const buffer = Buffer.from(base64Data, "base64");
      const blob = new Blob([buffer], { type: "image/jpeg" });

      const formData = new FormData();
      formData.append("source", blob, "berita-sd-inpres-nanaenoe.jpg");
      formData.append(
        "caption",
        link ? `${message ?? ""}\n\nBaca selengkapnya: ${link}` : message ?? ""
      );
      formData.append("access_token", accessToken);

      const fbRes = await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(pageId)}/photos`,
        {
          method: "POST",
          body: formData,
        }
      );

      const fbJson = await fbRes.json();
      if (!fbRes.ok || fbJson.error) {
        return NextResponse.json(
          {
            error:
              fbJson.error?.message ?? "Gagal memposting foto ke Halaman Facebook.",
          },
          { status: 500 }
        );
      }

      return NextResponse.json({ ok: true, id: fbJson.id });
    }

    // Posting teks + tautan artikel ke feed Halaman Facebook
    const params = new URLSearchParams({
      message: message ?? "",
      access_token: accessToken,
    });
    if (link) {
      params.set("link", link);
    }

    const fbRes = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(pageId)}/feed`,
      {
        method: "POST",
        body: params,
      }
    );

    const fbJson = await fbRes.json();
    if (!fbRes.ok || fbJson.error) {
      return NextResponse.json(
        {
          error: fbJson.error?.message ?? "Gagal memposting ke Halaman Facebook.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, id: fbJson.id });
  } catch (error) {
    console.error("Facebook auto-post error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menghubungkan ke Facebook." },
      { status: 500 }
    );
  }
}
