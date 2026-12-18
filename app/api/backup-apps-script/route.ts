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
    const { scriptUrl, folderId, fileName, content } = body as {
      scriptUrl?: string;
      folderId?: string;
      fileName?: string;
      content?: string;
    };

    if (!scriptUrl || !scriptUrl.startsWith("https://script.google.com/")) {
      return NextResponse.json(
        { error: "URL Web App Google Apps Script tidak valid." },
        { status: 400 }
      );
    }

    const res = await fetch(scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      redirect: "follow",
      body: JSON.stringify({
        folderId: folderId ?? "",
        fileName: fileName ?? "backup-sd-inpres-nanaenoe.json",
        content: content ?? "{}",
      }),
    });

    const text = await res.text();
    if (text.trim().startsWith("<!DOCTYPE") || text.includes("Access Denied")) {
      return NextResponse.json(
        {
          error:
            "Akses ditolak oleh Google Apps Script. Pastikan pada Deploy Apps Script, 'Yang memiliki akses' (Who has access) diatur ke 'Siapa saja' (Anyone), bukan Hanya saya / Organisasi.",
        },
        { status: 403 }
      );
    }

    let parsed: Record<string, unknown> = {};
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { message: text };
    }

    if (!res.ok || parsed.status === "error") {
      return NextResponse.json(
        { error: String(parsed.message ?? "Gagal menjalankan Apps Script.") },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, result: parsed });
  } catch (error) {
    console.error("Apps Script backup error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim backup ke Google Apps Script." },
      { status: 500 }
    );
  }
}
