import { config } from "./config";
import type { WordPressPost, BlogPost, Category } from "./types";

export class WordPressClient {
  private baseUrl: string;
  private cache: Map<string, { data: unknown; timestamp: number }> = new Map();

  constructor() {
    this.baseUrl = config.wordpress.baseUrl;
  }

  private getFullUrl(endpoint: string): string {
    return `${this.baseUrl}${config.wordpress.restUrl}${endpoint}`;
  }

  private async fetchWithCache<T>(url: string): Promise<T> {
    if (config.cache.enableCache) {
      const cached = this.cache.get(url);
      if (cached && Date.now() - cached.timestamp < config.cache.ttl * 1000) {
        return cached.data as T;
      }
    }

    try {
      const response = await fetch(url, {
        headers: {
          "Accept": "application/json",
          "User-Agent": "UwitechBlog/1.0",
        },
      });

      if (!response.ok) {
        throw new Error(`WordPress API error: ${response.status}`);
      }

      const data = (await response.json()) as T;

      if (config.cache.enableCache) {
        this.cache.set(url, { data, timestamp: Date.now() });
      }

      return data;
    } catch (error) {
      console.error(`Error fetching ${url}:`, error);
      throw error;
    }
  }

  async getPosts(
    page: number = 1,
    perPage: number = config.seo.postsPerPage
  ): Promise<{ posts: BlogPost[]; total: number }> {
    const url = this.getFullUrl(
      `/posts?page=${page}&per_page=${perPage}&_embed&orderby=date&order=desc`
    );

    const wpPosts = await this.fetchWithCache<WordPressPost[]>(url);

    // Get total count from response headers would be ideal, but using max items for now
    const posts = wpPosts.map((post) => this.transformPost(post));
    return { posts, total: posts.length };
  }

  async getPostBySlug(slug: string): Promise<BlogPost | null> {
    const url = this.getFullUrl(`/posts?slug=${slug}&_embed`);

    try {
      const wpPosts = await this.fetchWithCache<WordPressPost[]>(url);
      if (wpPosts.length === 0) return null;
      return this.transformPost(wpPosts[0]);
    } catch {
      return null;
    }
  }

  async getAllPosts(): Promise<BlogPost[]> {
    const allPosts: BlogPost[] = [];
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      try {
        const { posts } = await this.getPosts(page);
        if (posts.length === 0) {
          hasMore = false;
        } else {
          allPosts.push(...posts);
          page++;
        }
      } catch {
        hasMore = false;
      }
    }

    return allPosts;
  }

  async getCategories(): Promise<Category[]> {
    const url = this.getFullUrl("/categories?per_page=100");

    try {
      const wpCategories = await this.fetchWithCache<
        Array<{
          id: number;
          name: string;
          slug: string;
          description: string;
          count: number;
        }>
      >(url);

      return wpCategories.map((cat) => ({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description || "",
        count: cat.count,
      }));
    } catch {
      return [];
    }
  }

  async getPostsByCategory(
    categoryId: number
  ): Promise<BlogPost[]> {
    const url = this.getFullUrl(
      `/posts?categories=${categoryId}&per_page=100&_embed&orderby=date&order=desc`
    );

    try {
      const wpPosts = await this.fetchWithCache<WordPressPost[]>(url);
      return wpPosts.map((post) => this.transformPost(post));
    } catch {
      return [];
    }
  }

  private transformPost(wpPost: WordPressPost): BlogPost {
    const author = wpPost._embedded?.author?.[0];
    const featuredMedia = wpPost._embedded?.["wp:featuredmedia"]?.[0];

    return {
      id: wpPost.id,
      slug: wpPost.slug,
      title: this.stripHtml(wpPost.title.rendered),
      content: wpPost.content.rendered,
      excerpt: this.stripHtml(wpPost.excerpt.rendered),
      date: new Date(wpPost.date),
      modified: new Date(wpPost.modified),
      author: author?.name,
      authorUrl: author?.url,
      authorAvatar: author?.avatar_urls?.["96"],
      featuredImage: featuredMedia?.source_url,
      featuredImageAlt: featuredMedia?.alt_text,
      categories: [],
      tags: [],
      url: `${config.blog.siteUrl}/posts/${wpPost.slug}`,
    };
  }

  private stripHtml(html: string): string {
    return html
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .trim();
  }
}

export const wpClient = new WordPressClient();
