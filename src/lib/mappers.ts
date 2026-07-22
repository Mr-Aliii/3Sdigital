import type { Article, Author, Podcast, AdminArticle } from "@/lib/types";
import type { Article as DbArticle, Author as DbAuthor, Podcast as DbPodcast } from "@prisma/client";

export type ArticleWithAuthor = DbArticle & { author: DbAuthor };

export function mapAuthor(author: DbAuthor): Author {
  return {
    slug: author.slug,
    name: author.name,
    role: author.role,
    bio: author.bio,
    initials: author.initials,
    twitter: author.twitter ?? undefined,
    linkedin: author.linkedin ?? undefined,
  };
}

export function mapArticle(article: ArticleWithAuthor): Article {
  return {
    slug: article.slug,
    title: article.title,
    subtitle: article.subtitle,
    excerpt: article.excerpt,
    body: article.body as string[],
    category: article.category as Article["category"],
    tags: article.tags,
    image: article.imageUrl,
    authorSlug: article.author.slug,
    authorName: article.author.name,
    authorInitials: article.author.initials,
    publishedAt: article.publishedAt.toISOString(),
    readMinutes: article.readMinutes,
    isBreaking: article.isBreaking,
    isOriginal: article.isOriginal,
    views: article.views,
  };
}

export function mapAdminArticle(article: ArticleWithAuthor): AdminArticle {
  return {
    ...mapArticle(article),
    id: article.id,
    status: article.status,
    authorId: article.authorId,
    authorName: article.author.name,
  };
}

export function mapPodcast(podcast: DbPodcast): Podcast {
  return {
    id: podcast.youtubeId,
    title: podcast.title,
    category: podcast.category,
    description: podcast.description,
  };
}

export function mapBreakingHeadline(row: {
  id: string;
  title: string;
  category: string;
  linkUrl: string;
  sortOrder: number;
  isActive: boolean;
}) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    linkUrl: row.linkUrl,
    sortOrder: row.sortOrder,
    isActive: row.isActive,
  };
}
