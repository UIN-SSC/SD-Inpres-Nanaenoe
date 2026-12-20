import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import { isGoogleDriveConfigured, uploadFileToDrive } from "@/lib/gdrive";

export async function POST(request: NextRequest) {
  // Verifikasi token admin Firebase di server
  if (isFirebaseAdminConfigured) {
    const decoded = await verifyAdminToken(request.headers.get("authorization"));
    if (!decoded) {
      return NextResponse.json(
        { error: "Akses ditolak. Token admin tidak valid." },
        { status: 401 }
      );
    }
  }

  if (!isGoogleDriveConfigured) {
    return NextResponse.json(
      {
        error:
          "Google Drive API belum dikonfigurasi pada environment variables server.",
      },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const folderId =
      (formData.get("folderId") as string | null) ||
      process.env.GOOGLE_DRIVE_GALLERY_FOLDER_ID ||
      "1DilYkCPQewbm3SnBPjT39aRwwDDTUg7T";
    const makePublic = formData.get("makePublic") !== "false";

    if (!file) {
      return NextResponse.json(
        { error: "Berkas tidak ditemukan pada permintaan." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploaded = await uploadFileToDrive({
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      buffer,
      folderId,
      makePublic,
    });

    if (!uploaded) {
      return NextResponse.json(
        { error: "Gagal mengunggah berkas ke Google Drive." },
        { status: 500 }
      );
    }

    return NextResponse.json({ file: uploaded }, { status: 201 });
  } catch (error) {
    console.error("Drive upload error:", error);
    const detail = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: `Gagal mengunggah ke Google Drive: ${detail}` },
      { status: 500 }
    );
  }
}
