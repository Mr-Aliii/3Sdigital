import type { Article, Author, Podcast, BreakingHeadline } from "./types";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

// Re-export types for convenience
export type { Article, Author, Podcast, BreakingHeadline } from "./types";

const TIMEOUT_MS = 10_000;

async function fetchWithTimeout(url: string, init?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (err) {
    if ((err as Error).name === "AbortError") {
      throw new Error(`Request timed out after ${TIMEOUT_MS / 1000}s: ${url}`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

// Articles
export async function getPublishedArticles(): Promise<Article[]> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/articles`);
  if (!response.ok) throw new Error(`Failed to fetch articles: ${response.status} ${response.statusText}`);
  return response.json();
}

export async function getPublishedArticleBySlug(slug: string): Promise<Article | null> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/articles/${slug}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Failed to fetch article: ${response.status} ${response.statusText}`);
  return response.json();
}

export async function getPublishedArticlesByCategory(category: string): Promise<Article[]> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/articles/category/${encodeURIComponent(category)}`);
  if (!response.ok) throw new Error(`Failed to fetch articles by category: ${response.status} ${response.statusText}`);
  return response.json();
}

export async function getPublishedArticlesByAuthor(authorSlug: string): Promise<Article[]> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/articles/author/${encodeURIComponent(authorSlug)}`);
  if (!response.ok) throw new Error(`Failed to fetch articles by author: ${response.status} ${response.statusText}`);
  return response.json();
}

export async function searchPublishedArticles(q: string): Promise<Article[]> {
  if (!q.trim()) return [];
  const response = await fetchWithTimeout(`${API_BASE_URL}/search?q=${encodeURIComponent(q)}`);
  if (!response.ok) throw new Error(`Failed to search articles: ${response.status} ${response.statusText}`);
  return response.json();
}

// Authors
export async function getAuthors(): Promise<Author[]> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/authors`);
  if (!response.ok) throw new Error(`Failed to fetch authors: ${response.status} ${response.statusText}`);
  return response.json();
}

export async function getAuthorBySlug(slug: string): Promise<Author | null> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/authors/${slug}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Failed to fetch author: ${response.status} ${response.statusText}`);
  return response.json();
}

// Podcasts
export async function getPodcasts(): Promise<Podcast[]> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/podcasts`);
  if (!response.ok) throw new Error(`Failed to fetch podcasts: ${response.status} ${response.statusText}`);
  return response.json();
}

// Breaking Headlines
export async function getBreakingHeadlines(): Promise<BreakingHeadline[]> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/breaking`);
  if (!response.ok) throw new Error(`Failed to fetch breaking headlines: ${response.status} ${response.statusText}`);
  return response.json();
}

// Newsletter
export async function subscribeNewsletter(email: string): Promise<{ ok: true }> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/newsletter`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || `Failed to subscribe: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

// Contact
export async function submitContactMessage(data: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ ok: true }> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || `Failed to submit message: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

// Sitemap
export async function getSitemapData(): Promise<{
  articles: Array<{ slug: string; publishedAt: string }>;
  authors: Array<{ slug: string }>;
}> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/sitemap`);
  if (!response.ok) throw new Error(`Failed to fetch sitemap data: ${response.status} ${response.statusText}`);
  return response.json();
}

// Admin
export async function adminLogin(
  email: string,
  password: string,
): Promise<{
  token: string;
  user: { email: string; name: string; role: string };
}> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
    credentials: "include",
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || `Login failed: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

// --- Fix #18: Verify session via server (reads httpOnly cookie) ---
export async function adminGetMe(): Promise<{
  email: string;
  name: string;
  role: string;
} | null> {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/admin/me`, {
      credentials: "include",
    });
    if (!response.ok) return null;
    return response.json();
  } catch {
    return null;
  }
}
