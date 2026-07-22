// Re-export API functions from the new API module
// This file is kept for backwards compatibility with existing imports
export {
  getPublishedArticles,
  getPublishedArticleBySlug,
  getPublishedArticlesByCategory,
  getPublishedArticlesByAuthor,
  searchPublishedArticles,
  getAuthors,
  getAuthorBySlug,
  getPodcasts,
  getBreakingHeadlines,
  subscribeNewsletter,
  submitContactMessage,
  getSitemapData,
} from '@/lib/api';