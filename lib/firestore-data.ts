import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  limit,
  where,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "./firebase";
import {
  DEFAULT_ACHIEVEMENTS,
  DEFAULT_DOCUMENTS,
  DEFAULT_EXTRACURRICULARS,
  DEFAULT_GALLERIES,
  DEFAULT_POSTS,
  DEFAULT_SCHOOL_PROFILE,
  DEFAULT_TEACHERS,
} from "./default-data";
import type {
  Achievement,
  Extracurricular,
  GalleryAlbum,
  HeroSlideItem,
  Post,
  SchoolDocument,
  SchoolProfile,
  Teacher,
} from "./types";

function toIsoDate(value: unknown): string {
  if (!value) return new Date().toISOString();
  if (typeof value === "string") return value;
  if (typeof value === "object" && value !== null && "toDate" in value) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

export async function getHeroSlides(): Promise<HeroSlideItem[]> {
  if (!isFirebaseConfigured || !db) {
    return [{ src: "/images/hero-sekolah.jpg", title: "Gedung SD Inpres Nanaenoe" }];
  }

  try {
    const metaSnap = await getDoc(doc(db, "settings", "hero_slides_meta"));
    if (metaSnap.exists()) {
      const count = Number(metaSnap.data().count ?? 0);
      if (count > 0) {
        const slideSnaps = await Promise.all(
          Array.from({ length: count }, (_, i) =>
            getDoc(doc(db!, "settings", `hero_slide_${i}`))
          )
        );
        const slides: HeroSlideItem[] = slideSnaps
          .filter((s) => s.exists() && Boolean(s.data().src))
          .map((s) => ({
            src: String(s.data()!.src),
            title: s.data()!.title ? String(s.data()!.title) : "",
          }));
        if (slides.length > 0) return slides;
      }
    }

    const profileSnap = await getDoc(doc(db, "settings", "school_profile"));
    if (profileSnap.exists()) {
      const arr = profileSnap.data().heroSlides;
      if (Array.isArray(arr) && arr.length > 0) {
        return arr.map((item: string | HeroSlideItem) =>
          typeof item === "string" ? { src: item, title: "" } : item
        );
      }
    }
    return [{ src: "/images/hero-sekolah.jpg", title: "Gedung SD Inpres Nanaenoe" }];
  } catch {
    return [{ src: "/images/hero-sekolah.jpg", title: "Gedung SD Inpres Nanaenoe" }];
  }
}

export async function getSchoolProfile(): Promise<SchoolProfile> {
  if (!isFirebaseConfigured || !db) {
    return DEFAULT_SCHOOL_PROFILE;
  }

  try {
    const snap = await getDoc(doc(db, "settings", "school_profile"));
    if (!snap.exists()) {
      return DEFAULT_SCHOOL_PROFILE;
    }
    const data = snap.data() as Partial<SchoolProfile>;
    return {
      ...DEFAULT_SCHOOL_PROFILE,
      ...data,
      stats: {
        ...DEFAULT_SCHOOL_PROFILE.stats,
        ...(data.stats ?? {}),
      },
      mission: data.mission?.length ? data.mission : DEFAULT_SCHOOL_PROFILE.mission,
    };
  } catch {
    return DEFAULT_SCHOOL_PROFILE;
  }
}

export async function getTeachers(): Promise<Teacher[]> {
  if (!isFirebaseConfigured || !db) {
    return DEFAULT_TEACHERS;
  }

  try {
    const q = query(collection(db, "teachers"), orderBy("order", "asc"));
    const snap = await getDocs(q);
    if (snap.empty) {
      return DEFAULT_TEACHERS;
    }
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Teacher, "id">),
    }));
  } catch {
    return DEFAULT_TEACHERS;
  }
}

export async function getPosts(maxCount?: number): Promise<Post[]> {
  if (!isFirebaseConfigured || !db) {
    return maxCount ? DEFAULT_POSTS.slice(0, maxCount) : DEFAULT_POSTS;
  }

  try {
    const q = maxCount
      ? query(
          collection(db, "posts"),
          orderBy("publishedAt", "desc"),
          limit(maxCount)
        )
      : query(collection(db, "posts"), orderBy("publishedAt", "desc"));

    const snap = await getDocs(q);
    if (snap.empty) {
      return maxCount ? DEFAULT_POSTS.slice(0, maxCount) : DEFAULT_POSTS;
    }

    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title ?? ""),
        slug: String(data.slug ?? d.id),
        category: data.category ?? "kegiatan",
        excerpt: String(data.excerpt ?? ""),
        content: String(data.content ?? ""),
        coverDriveId: String(data.coverDriveId ?? ""),
        publishedAt: toIsoDate(data.publishedAt),
        authorUid: String(data.authorUid ?? "admin"),
      };
    });
  } catch {
    return maxCount ? DEFAULT_POSTS.slice(0, maxCount) : DEFAULT_POSTS;
  }
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  if (!isFirebaseConfigured || !db) {
    return DEFAULT_POSTS.find((p) => p.slug === slug) ?? null;
  }

  try {
    const q = query(collection(db, "posts"), where("slug", "==", slug), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) {
      return DEFAULT_POSTS.find((p) => p.slug === slug) ?? null;
    }
    const d = snap.docs[0];
    const data = d.data();
    return {
      id: d.id,
      title: String(data.title ?? ""),
      slug: String(data.slug ?? d.id),
      category: data.category ?? "kegiatan",
      excerpt: String(data.excerpt ?? ""),
      content: String(data.content ?? ""),
      coverDriveId: String(data.coverDriveId ?? ""),
      publishedAt: toIsoDate(data.publishedAt),
      authorUid: String(data.authorUid ?? "admin"),
    };
  } catch {
    return DEFAULT_POSTS.find((p) => p.slug === slug) ?? null;
  }
}

export async function getGalleries(): Promise<GalleryAlbum[]> {
  if (!isFirebaseConfigured || !db) {
    return DEFAULT_GALLERIES;
  }

  try {
    const q = query(collection(db, "galleries"), orderBy("eventDate", "desc"));
    const snap = await getDocs(q);
    if (snap.empty) {
      return DEFAULT_GALLERIES;
    }
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<GalleryAlbum, "id">),
    }));
  } catch {
    return DEFAULT_GALLERIES;
  }
}

export async function getDocuments(
  category?: SchoolDocument["category"]
): Promise<SchoolDocument[]> {
  if (!isFirebaseConfigured || !db) {
    return category
      ? DEFAULT_DOCUMENTS.filter((docItem) => docItem.category === category)
      : DEFAULT_DOCUMENTS;
  }

  try {
    const q = category
      ? query(collection(db, "documents"), where("category", "==", category))
      : query(collection(db, "documents"), orderBy("updatedAt", "desc"));
    const snap = await getDocs(q);
    if (snap.empty) {
      return category
        ? DEFAULT_DOCUMENTS.filter((docItem) => docItem.category === category)
        : DEFAULT_DOCUMENTS;
    }
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title ?? ""),
        category: data.category ?? "kurikulum",
        driveFileId: String(data.driveFileId ?? ""),
        updatedAt: toIsoDate(data.updatedAt),
      };
    });
  } catch {
    return category
      ? DEFAULT_DOCUMENTS.filter((docItem) => docItem.category === category)
      : DEFAULT_DOCUMENTS;
  }
}

export async function getAchievements(): Promise<Achievement[]> {
  if (!isFirebaseConfigured || !db) {
    return DEFAULT_ACHIEVEMENTS;
  }

  try {
    const q = query(collection(db, "achievements"), orderBy("year", "desc"));
    const snap = await getDocs(q);
    if (snap.empty) {
      return DEFAULT_ACHIEVEMENTS;
    }
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Achievement, "id">),
    }));
  } catch {
    return DEFAULT_ACHIEVEMENTS;
  }
}

export async function getExtracurriculars(): Promise<Extracurricular[]> {
  if (!isFirebaseConfigured || !db) {
    return DEFAULT_EXTRACURRICULARS;
  }

  try {
    const snap = await getDocs(collection(db, "extracurriculars"));
    if (snap.empty) {
      return DEFAULT_EXTRACURRICULARS;
    }
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Extracurricular, "id">),
    }));
  } catch {
    return DEFAULT_EXTRACURRICULARS;
  }
}
