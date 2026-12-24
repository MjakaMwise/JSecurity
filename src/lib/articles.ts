import { blogPosts, getAuthor, getReadTime } from "@/lib/blogData";
import type { BlogPost } from "@/lib/blogData";
import { usePublicContent } from "@/lib/publicContent";
import type { PublicContent } from "@/lib/publicContent";

/** An article as the pages show it. It is built into the website or comes from the admin area. */
export interface Article {
  /** Last part of the address: a number for a built-in article, words for one from the admin area. */
  id: string;
  featured: boolean;
  category: string;
  date: string;
  author: string;
  title: string;
  excerpt: string;
  tags: string[];
  readTime: string;
  sources: BlogPost["sources"];
  /** Our own HTML of a built-in article. */
  html?: string;
  /** Text from the admin area. It is never used as HTML, see RichText. */
  text?: string;
}

const fromWebsite = (post: BlogPost): Article => ({
  id: String(post.id),
  featured: Boolean(post.featured),
  category: post.category,
  date: post.date,
  author: getAuthor(post),
  title: post.title,
  excerpt: post.excerpt,
  tags: post.tags,
  readTime: getReadTime(post.content),
  sources: post.sources,
  html: post.content,
});

const fromServer = (post: PublicContent["blog"]): Article => ({
  id: post.slug,
  featured: false,
  category: post.category,
  date: new Date(post.updated_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "2-digit" }),
  author: post.author,
  title: post.title,
  excerpt: post.excerpt,
  tags: post.tags,
  readTime: getReadTime(post.content),
  sources: [],
  text: post.content,
});

/** The posts from the admin area, newest first, and below them the articles that are built in. */
export const useArticles = () => {
  const { items, status, retry } = usePublicContent("blog");
  return { articles: [...items.map(fromServer), ...blogPosts.map(fromWebsite)], status, retry };
};

/** The categories that have an article, in the order of the articles. */
export const getCategories = (articles: Article[]): string[] => [...new Set(articles.map((one) => one.category))];
