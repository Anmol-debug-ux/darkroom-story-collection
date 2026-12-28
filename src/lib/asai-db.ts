import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { z } from "zod";
import { getFirebaseDb } from "./firebase";
import {
  defaultQuantXploreChannel,
  defaultQuantXploreVideos,
  selectedWork,
  type ShippedProject,
  type YouTubeChannelInfo,
  type YouTubeVideoItem,
} from "./portfolio";

export const inquiryInputSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100, "Name is too long."),
  email: z.string().trim().email("Please enter a valid email.").max(254, "Email is too long."),
  subject: z.string().trim().min(3, "Please add a subject.").max(150, "Subject is too long."),
  message: z
    .string()
    .trim()
    .min(10, "Message should be at least 10 characters.")
    .max(2000, "Keep the message under 2000 characters."),
});

export type InquiryInput = z.infer<typeof inquiryInputSchema>;
export type InquiryStatus = "new" | "read" | "replied" | "archived";

export type InquiryRecord = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  adminNote?: string;
  createdAt?: Date | null;
};

function normalizeUrl(val: string): string {
  return val.trim().replace(/^(https?):\/\//i, (_, scheme: string) => `${scheme.toLowerCase()}://`);
}

const safeUrl = z
  .string()
  .transform(normalizeUrl)
  .refine(
    (v) => v === "" || (/^https?:\/\//.test(v) && v.length <= 500),
    "URL must start with https:// or http://",
  );

export const projectSchema = z.object({
  id: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens."),
  title: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(80),
  year: z.string().trim().min(4).max(12),
  status: z.string().trim().min(2).max(40),
  summary: z.string().trim().min(10).max(600),
  points: z.array(z.string().trim().min(1).max(240)).max(10),
  tags: z.array(z.string().trim().min(1).max(40)).max(15),
  href: safeUrl.optional(),
  linkLabel: z.string().trim().max(40).optional(),
  repoUrl: safeUrl.optional(),
  repoLabel: z.string().trim().max(40).optional(),
  featured: z.boolean().optional(),
  order: z.number().finite().min(0).max(1000),
});

export const youtubeVideoSchema = z.object({
  id: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-zA-Z0-9_-]+$/, "Use letters, numbers, hyphens, or underscores."),
  title: z.string().trim().min(2).max(160),
  url: z
    .string()
    .transform(normalizeUrl)
    .refine(
      (v) => /^https?:\/\//.test(v) && v.length <= 500,
      "Video URL must start with https:// or http://",
    ),
  description: z.string().trim().max(800),
  topic: z.string().trim().max(80).optional(),
  publishedAt: z.string().trim().max(60).optional(),
  duration: z.string().trim().max(30).optional(),
  status: z.string().trim().max(40).optional(),
  thumbnailUrl: safeUrl.optional(),
  order: z.number().finite().min(0).max(1000),
});

function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === "object" && value !== null && "toDate" in value) {
    return (value as Timestamp).toDate();
  }
  return null;
}

function cleanObject<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const out: Partial<T> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined && v !== "") {
      out[k as keyof T] = v as T[keyof T];
    }
  }
  return out;
}

export async function submitInquiry(input: InquiryInput): Promise<string> {
  const parsed = inquiryInputSchema.parse(input);
  const db = getFirebaseDb();
  if (!db) {
    throw new Error("Firebase is not configured.");
  }
  const ref = await addDoc(collection(db, "inquiries"), {
    name: parsed.name,
    email: parsed.email,
    subject: parsed.subject,
    message: parsed.message,
    status: "new",
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export function subscribeInquiries(
  onData: (items: InquiryRecord[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onError(new Error("Firebase is not configured."));
    return () => {};
  }
  const q = query(collection(db, "inquiries"), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => {
          const data = d.data();
          const record: InquiryRecord = {
            id: d.id,
            name: String(data["name"] ?? ""),
            email: String(data["email"] ?? ""),
            subject: String(data["subject"] ?? ""),
            message: String(data["message"] ?? ""),
            status: (data["status"] as InquiryStatus) || "new",
            createdAt: toDate(data["createdAt"]),
          };
          if (typeof data["adminNote"] === "string") {
            record.adminNote = data["adminNote"];
          }
          return record;
        }),
      );
    },
    (err) => onError(err),
  );
}

export async function updateInquiry(
  id: string,
  updates: { status?: InquiryStatus; adminNote?: string },
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  const payload: Record<string, unknown> = {};
  if (updates.status !== undefined) payload["status"] = updates.status;
  if (updates.adminNote !== undefined) payload["adminNote"] = updates.adminNote;
  await updateDoc(doc(db, "inquiries", id), payload);
}

export async function deleteInquiry(id: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  await deleteDoc(doc(db, "inquiries", id));
}

export async function fetchProjects(): Promise<ShippedProject[]> {
  const db = getFirebaseDb();
  if (!db) return selectedWork;
  try {
    const snap = await getDocs(query(collection(db, "projects"), orderBy("order", "asc")));
    if (snap.empty) return selectedWork;
    return snap.docs.map((d) => {
      const data = d.data();
      const item: ShippedProject = {
        id: d.id,
        title: String(data["title"] ?? ""),
        category: String(data["category"] ?? ""),
        year: String(data["year"] ?? "2026"),
        status: String(data["status"] ?? "Live"),
        summary: String(data["summary"] ?? ""),
        points: Array.isArray(data["points"]) ? data["points"].map(String) : [],
        tags: Array.isArray(data["tags"]) ? data["tags"].map(String) : [],
        order: typeof data["order"] === "number" ? data["order"] : 99,
      };
      if (typeof data["href"] === "string" && data["href"]) item.href = data["href"];
      if (typeof data["linkLabel"] === "string" && data["linkLabel"])
        item.linkLabel = data["linkLabel"];
      if (typeof data["repoUrl"] === "string" && data["repoUrl"]) item.repoUrl = data["repoUrl"];
      if (typeof data["repoLabel"] === "string" && data["repoLabel"])
        item.repoLabel = data["repoLabel"];
      if (typeof data["featured"] === "boolean") item.featured = data["featured"];
      return item;
    });
  } catch {
    return selectedWork;
  }
}

export function subscribeProjects(
  onData: (items: ShippedProject[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(selectedWork);
    return () => {};
  }
  const q = query(collection(db, "projects"), orderBy("order", "asc"));
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => {
          const data = d.data();
          const item: ShippedProject = {
            id: d.id,
            title: String(data["title"] ?? ""),
            category: String(data["category"] ?? ""),
            year: String(data["year"] ?? "2026"),
            status: String(data["status"] ?? "Live"),
            summary: String(data["summary"] ?? ""),
            points: Array.isArray(data["points"]) ? data["points"].map(String) : [],
            tags: Array.isArray(data["tags"]) ? data["tags"].map(String) : [],
            order: typeof data["order"] === "number" ? data["order"] : 99,
          };
          if (typeof data["href"] === "string" && data["href"]) item.href = data["href"];
          if (typeof data["linkLabel"] === "string" && data["linkLabel"])
            item.linkLabel = data["linkLabel"];
          if (typeof data["repoUrl"] === "string" && data["repoUrl"])
            item.repoUrl = data["repoUrl"];
          if (typeof data["repoLabel"] === "string" && data["repoLabel"])
            item.repoLabel = data["repoLabel"];
          if (typeof data["featured"] === "boolean") item.featured = data["featured"];
          return item;
        }),
      );
    },
    (err) => onError?.(err),
  );
}

export async function saveProject(input: ShippedProject): Promise<void> {
  const parsed = projectSchema.parse(input);
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  const { id, ...rest } = parsed;
  await setDoc(doc(db, "projects", id), cleanObject(rest), { merge: true });
}

export async function deleteProject(id: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  await deleteDoc(doc(db, "projects", id));
}

export async function fetchQuantXplore(): Promise<{
  channel: YouTubeChannelInfo;
  videos: YouTubeVideoItem[];
}> {
  const db = getFirebaseDb();
  if (!db) {
    return { channel: defaultQuantXploreChannel, videos: defaultQuantXploreVideos };
  }
  try {
    const [chSnap, vidSnap] = await Promise.all([
      getDoc(doc(db, "youtubeChannels", "quantxplore")),
      getDocs(query(collection(db, "youtubeVideos"), orderBy("order", "asc"))),
    ]);
    let channel: YouTubeChannelInfo = defaultQuantXploreChannel;
    if (chSnap.exists()) {
      const d = chSnap.data();
      channel = {
        name: String(d["name"] ?? defaultQuantXploreChannel.name),
        tagline: String(d["tagline"] ?? defaultQuantXploreChannel.tagline),
        description: String(d["description"] ?? defaultQuantXploreChannel.description),
        themes: Array.isArray(d["themes"])
          ? d["themes"].map(String)
          : defaultQuantXploreChannel.themes,
        status: String(d["status"] ?? defaultQuantXploreChannel.status),
      };
      if (typeof d["handle"] === "string" && d["handle"]) channel.handle = d["handle"];
      if (typeof d["url"] === "string" && d["url"]) channel.url = d["url"];
      if (typeof d["cadence"] === "string" && d["cadence"]) channel.cadence = d["cadence"];
      if (Array.isArray(d["stats"])) {
        channel.stats = d["stats"]
          .filter((s): s is { label: string; value: string } => Boolean(s?.label && s?.value))
          .map((s) => ({ label: String(s.label), value: String(s.value) }));
      }
    }
    const videos: YouTubeVideoItem[] = vidSnap.empty
      ? defaultQuantXploreVideos
      : vidSnap.docs.map((docSnap) => {
          const d = docSnap.data();
          const v: YouTubeVideoItem = {
            id: docSnap.id,
            title: String(d["title"] ?? ""),
            url: String(d["url"] ?? ""),
            description: String(d["description"] ?? ""),
            order: typeof d["order"] === "number" ? d["order"] : 99,
          };
          if (typeof d["topic"] === "string" && d["topic"]) v.topic = d["topic"];
          if (typeof d["publishedAt"] === "string" && d["publishedAt"])
            v.publishedAt = d["publishedAt"];
          if (typeof d["duration"] === "string" && d["duration"]) v.duration = d["duration"];
          if (typeof d["status"] === "string" && d["status"]) v.status = d["status"];
          if (typeof d["thumbnailUrl"] === "string" && d["thumbnailUrl"])
            v.thumbnailUrl = d["thumbnailUrl"];
          return v;
        });
    return { channel, videos };
  } catch {
    return { channel: defaultQuantXploreChannel, videos: defaultQuantXploreVideos };
  }
}

export async function saveChannelInfo(info: YouTubeChannelInfo): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  await setDoc(
    doc(db, "youtubeChannels", "quantxplore"),
    {
      ...cleanObject(info as unknown as Record<string, unknown>),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function saveYouTubeVideo(video: YouTubeVideoItem): Promise<void> {
  const parsed = youtubeVideoSchema.parse(video);
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  const { id, ...rest } = parsed;
  const cleaned = cleanObject(rest);
  // description is required by firestore.rules even when empty string
  cleaned["description"] = parsed.description;
  await setDoc(doc(db, "youtubeVideos", id), cleaned, { merge: true });
}

export async function deleteYouTubeVideo(id: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  await deleteDoc(doc(db, "youtubeVideos", id));
}

export async function seedInitialPortfolioData(): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  const batch = writeBatch(db);
  for (const project of selectedWork) {
    const { id, ...rest } = project;
    batch.set(doc(db, "projects", id), cleanObject(rest as Record<string, unknown>), {
      merge: true,
    });
  }
  batch.set(
    doc(db, "youtubeChannels", "quantxplore"),
    {
      ...cleanObject(defaultQuantXploreChannel as unknown as Record<string, unknown>),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
  for (const video of defaultQuantXploreVideos) {
    const { id, ...rest } = video;
    batch.set(doc(db, "youtubeVideos", id), cleanObject(rest as Record<string, unknown>), {
      merge: true,
    });
  }
  await batch.commit();
}
