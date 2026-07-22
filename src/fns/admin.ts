import type { Category } from "@/lib/types";

// Admin API functions - These now call the Express API endpoints
// Session token is in httpOnly cookie (auto-sent by browser with credentials: "include")

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

export interface AdminArticle {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  body: string[];
  category: Category;
  tags: string[];
  image: string;
  authorId: string;
  authorName: string;
  authorSlug: string;
  authorInitials: string;
  publishedAt: string;
  readMinutes: number;
  views: number;
  isBreaking: boolean;
  isOriginal: boolean;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  updatedAt?: string;
}

// Helper to get auth token from localStorage
function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  const session = localStorage.getItem("admin_session");
  if (!session) return null;
  try {
    const { token } = JSON.parse(session);
    return token || null;
  } catch {
    return null;
  }
}

// Helper to make authenticated requests
// Uses both httpOnly cookie (production) + Authorization header (dev/Vite proxy)
async function authFetch(url: string, options: RequestInit = {}) {
  const token = getAuthToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: "include", // Send httpOnly cookie when available
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

// --- Fix #18: Server-side auth verification ---
export async function adminGetMe(): Promise<{ email: string; name: string; role: string } | null> {
  try {
    const token = getAuthToken();
    const response = await fetch(`${API_BASE_URL}/admin/me`, {
      credentials: "include",
      ...(token && { headers: { Authorization: `Bearer ${token}` } }),
    });
    if (!response.ok) return null;
    return response.json();
  } catch {
    return null;
  }
}

// Articles
export async function adminGetArticles(): Promise<AdminArticle[]> {
  return authFetch(`${API_BASE_URL}/admin/articles`);
}

export async function adminGetArticle(id: string): Promise<AdminArticle | null> {
  return authFetch(`${API_BASE_URL}/admin/articles/${id}`);
}

export async function adminCreateArticle(
  data: Omit<AdminArticle, "id" | "updatedAt">,
): Promise<AdminArticle> {
  return authFetch(`${API_BASE_URL}/admin/articles`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function adminUpdateArticle(data: AdminArticle): Promise<AdminArticle> {
  return authFetch(`${API_BASE_URL}/admin/articles/${data.id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function adminDeleteArticle(id: string): Promise<{ ok: true }> {
  return authFetch(`${API_BASE_URL}/admin/articles/${id}`, {
    method: "DELETE",
  });
}

// Authors
export interface AdminAuthor {
  id: string;
  slug: string;
  name: string;
  role: string;
  bio: string;
  initials: string;
  twitter?: string;
  linkedin?: string;
  articleCount?: number;
}

export async function adminGetAuthors(): Promise<AdminAuthor[]> {
  return authFetch(`${API_BASE_URL}/admin/authors`);
}

export async function adminCreateAuthor(
  data: Omit<AdminAuthor, "id" | "slug">,
): Promise<AdminAuthor> {
  return authFetch(`${API_BASE_URL}/admin/authors`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function adminUpdateAuthor(data: AdminAuthor): Promise<AdminAuthor> {
  return authFetch(`${API_BASE_URL}/admin/authors/${data.id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function adminDeleteAuthor(id: string): Promise<{ ok: true }> {
  return authFetch(`${API_BASE_URL}/admin/authors/${id}`, {
    method: "DELETE",
  });
}

// Podcasts
export interface AdminPodcast {
  id: string;
  youtubeId: string;
  title: string;
  category: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export async function adminGetPodcasts(): Promise<AdminPodcast[]> {
  return authFetch(`${API_BASE_URL}/admin/podcasts`);
}

export async function adminCreatePodcast(
  data: Omit<AdminPodcast, "id" | "createdAt" | "updatedAt">,
): Promise<AdminPodcast> {
  return authFetch(`${API_BASE_URL}/admin/podcasts`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function adminUpdatePodcast(data: AdminPodcast): Promise<AdminPodcast> {
  return authFetch(`${API_BASE_URL}/admin/podcasts/${data.id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function adminDeletePodcast(id: string): Promise<{ ok: true }> {
  return authFetch(`${API_BASE_URL}/admin/podcasts/${id}`, {
    method: "DELETE",
  });
}

// Newsletter Subscribers
export interface Subscriber {
  id: string;
  email: string;
  createdAt: string;
}

export async function adminGetSubscribers(): Promise<Subscriber[]> {
  return authFetch(`${API_BASE_URL}/admin/subscribers`);
}

// Contact Messages
export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export async function adminGetMessages(): Promise<ContactMessage[]> {
  return authFetch(`${API_BASE_URL}/admin/messages`);
}

// Stats
export interface DashboardStats {
  articles: number;
  published: number;
  drafts: number;
  authors: number;
  podcasts: number;
  subscribers: number;
  messages: number;
  breaking: number;
  totalViews: number;
}

export async function adminGetStats(): Promise<DashboardStats> {
  return authFetch(`${API_BASE_URL}/admin/stats`);
}

// Breaking Headlines
export interface BreakingHeadline {
  id: string;
  title: string;
  category: string;
  linkUrl: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export async function adminGetBreakingHeadlines(): Promise<BreakingHeadline[]> {
  return authFetch(`${API_BASE_URL}/admin/breaking`);
}

export async function adminCreateBreakingHeadline(
  data: Omit<BreakingHeadline, "id" | "createdAt" | "updatedAt">,
): Promise<BreakingHeadline> {
  return authFetch(`${API_BASE_URL}/admin/breaking`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function adminUpdateBreakingHeadline(
  data: Omit<BreakingHeadline, "createdAt" | "updatedAt">,
): Promise<BreakingHeadline> {
  return authFetch(`${API_BASE_URL}/admin/breaking/${data.id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function adminDeleteBreakingHeadline(id: string): Promise<{ ok: true }> {
  return authFetch(`${API_BASE_URL}/admin/breaking/${id}`, {
    method: "DELETE",
  });
}

// Dashboard
export interface DashboardData {
  stats: DashboardStats;
  recentArticles: Array<{
    id: string;
    title: string;
    slug: string;
    status: string;
    category: string;
    authorName: string;
    publishedAt: string;
    updatedAt: string;
  }>;
  reminders: {
    scheduledCount: number;
    scheduledArticles: Array<{
      id: string;
      title: string;
      slug: string;
      publishedAt: string;
    }>;
    staleDraftCount: number;
    staleDrafts: Array<{
      id: string;
      title: string;
      slug: string;
      updatedAt: string;
    }>;
  };
}

export async function adminGetDashboard(): Promise<DashboardData> {
  return authFetch(`${API_BASE_URL}/admin/dashboard`);
}

// Image Upload
export async function adminUploadImage(
  file: File,
): Promise<{ path: string; filename: string; size: number; mimetype: string }> {
  const token = getAuthToken();
  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(`${API_BASE_URL}/admin/upload-image`, {
    method: "POST",
    credentials: "include",
    headers,
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Upload failed" }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}
