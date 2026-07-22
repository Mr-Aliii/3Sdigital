export type Category =
  | "Politics"
  | "Sports"
  | "Lifestyle"
  | "Podcasts"
  | "Opinion"
  | "3S Originals"
  | "Technology"
  | "Business"
  | "World";

export const CATEGORIES: Category[] = [
  "Politics",
  "Sports",
  "Lifestyle",
  "Podcasts",
  "Opinion",
  "3S Originals",
  "Technology",
  "Business",
  "World",
];

export interface Article {
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  body: string[];
  category: Category;
  tags: string[];
  image: string;
  authorSlug: string;
  authorName: string;
  authorInitials: string;
  publishedAt: string;
  readMinutes: number;
  isBreaking?: boolean;
  isOriginal?: boolean;
  views: number;
}

export interface Author {
  slug: string;
  name: string;
  role: string;
  bio: string;
  initials: string;
  twitter?: string;
  linkedin?: string;
}

export interface Podcast {
  id: string;
  title: string;
  category: string;
  description: string;
}

export interface BreakingHeadline {
  id: string;
  title: string;
  category: string;
  linkUrl: string;
  sortOrder: number;
  isActive: boolean;
}

export interface AdminArticle extends Article {
  id: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  authorId: string;
  authorName: string;
}
