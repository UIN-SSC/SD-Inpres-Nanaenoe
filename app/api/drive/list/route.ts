import { NextRequest, NextResponse } from "next/server";
import { isGoogleDriveConfigured, listDriveFiles } from "@/lib/gdrive";
import { DEFAULT_DRIVE_DEMO_FILES } from "@/lib/default-data";

export const revalidate = 300; // Cache 5 menit untuk menghemat kuota Google Drive API

export async function GET(request: NextRequest) {
  const folderId =
    request.nextUrl.searchParams.get("folderId") ||
    process.env.GOOGLE_DRIVE_GALLERY_FOLDER_ID ||
    "";

  if (!isGoogleDriveConfigured || !folderId || folderId.startsWith("demo-")) {
    return NextResponse.json(
      {
        source: "demo",
        files: DEFAULT_DRIVE_DEMO_FILES,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  }

  try {
    const files = await listDriveFiles(folderId);
    return NextResponse.json(
      {
        source: "google-drive",
        files,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (error) {
    console.error("Drive list error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil daftar file dari Google Drive." },
      { status: 500 }
    );
  }
}
