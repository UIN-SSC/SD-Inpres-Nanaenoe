import type { MetadataRoute } from "next";

const BASE_URL = "https://sdinpresnanaenoe.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/profil/sejarah",
    "/profil/visi-misi",
    "/profil/organisasi",
    "/profil/guru-staf",
    "/profil/sarana",
    "/akademik/kurikulum",
    "/akademik/kalender",
    "/akademik/ekstrakurikuler",
    "/akademik/prestasi",
    "/akademik/tata-tertib",
    "/akademik/unduhan",
    "/berita",
    "/galeri",
    "/ppdb",
    "/kontak",
  ];

  return routes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/berita" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.8,
  }));
}
