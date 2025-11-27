import { config } from "./config";
import type { BlogPost, Category } from "./types";

/**
 * WPGraphQL Client - GraphQL-based WordPress API client
 * Requires WPGraphQL plugin installed on WordPress site
 * https://www.wpgraphql.com
 */
export class WPGraphQLClient {
  private baseUrl: string;
  private cache: Map<string, { data: unknown; timestamp: number }> = new Map();

  constructor() {
    this.baseUrl = config.wordpress.baseUrl;
  }

  private getGraphQLUrl(): string {
    return `${this.baseUrl}/graphql`;
  }

  /**
   * Execute GraphQL query with caching
   */
  private async fetchGraphQL<T>(
    query: string,
    variables: Record<string, unknown> = {}
  ): Promise<T> {
    const cacheKey = JSON.stringify({ query, variables });

    // Check cache
    if (config.cache.enableCache) {
      const cached = this.cache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < config.cache.ttl * 1000) {
        return cached.data as T;
      }
    }

    try {
      const response = await fetch(this.getGraphQLUrl(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "UwitechBlog/1.0",
        },
        body: JSON.stringify({ query, variables }),
      });

      if (!response.ok) {
        throw new Error(`GraphQL error: ${response.status}`);
      }

      const result = (await response.json()) as {
        data?: T;
        errors?: Array<{ message: string }>;
      };

      if (result.errors) {
        console.error("GraphQL Errors:", result.errors);
        throw new Error(result.errors[0]?.message || "GraphQL error");
      }

      if (!result.data) {
        throw new Error("No data returned from GraphQL");
      }

      // Cache the result
      if (config.cache.enableCache) {
        this.cache.set(cacheKey, { data: result.data, timestamp: Date.now() });
      }

      return result.data;
    } catch (error) {
      console.error("GraphQL fetch error:", error);
      throw error;
    }
  }

  /**
   * Get all posts with pagination
   */
  async getPosts(
    page: number = 1,
    perPage: number = config.seo.postsPerPage
  ): Promise<{ posts: BlogPost[]; total: number }> {
    const query = `
      query GetPosts($first: Int!, $after: String) {
        posts(first: $first, after: $after, where: { status: PUBLISH }) {
          pageInfo {
            endCursor
            hasNextPage
            hasPreviousPage
            startCursor
          }
          edges {
            cursor
            node {
              id
              databaseId
              title
              slug
              content(format: RAW)
              excerpt(format: RAW)
              date
              modified
              featuredImage {
                node {
                  sourceUrl
                  altText
                  title
                }
              }
              author {
                node {
                  id
                  name
                  url
                  avatar {
                    url
                  }
                }
              }
              categories(first: 10) {
                edges {
                  node {
                    id
                    name
                    slug
                  }
                }
              }
              tags(first: 10) {
                edges {
                  node {
                    id
                    name
                    slug
                  }
                }
              }
            }
          }
        }
      }
    `;

    const variables = {
      first: perPage,
      after: page > 1 ? this.getCursor(page, perPage) : null,
    };

    interface GraphQLPostsResponse {
      posts: {
        edges: Array<{
          node: {
            id: string;
            databaseId: number;
            title: string;
            slug: string;
            content: string;
            excerpt: string;
            date: string;
            modified: string;
            featuredImage?: {
              node: {
                sourceUrl: string;
                altText: string;
                title: string;
              };
            };
            author?: {
              node: {
                id: string;
                name: string;
                url: string;
                avatar: { url: string };
              };
            };
            categories: {
              edges: Array<{
                node: {
                  id: string;
                  name: string;
                  slug: string;
                };
              }>;
            };
            tags: {
              edges: Array<{
                node: {
                  id: string;
                  name: string;
                  slug: string;
                };
              }>;
            };
          };
        }>;
      };
    }

    const data = await this.fetchGraphQL<GraphQLPostsResponse>(
      query,
      variables
    );

    const posts = data.posts.edges.map((edge) =>
      this.transformPost(edge.node)
    );

    return {
      posts,
      total: posts.length,
    };
  }

  /**
   * Get single post by slug
   */
  async getPostBySlug(slug: string): Promise<BlogPost | null> {
    const query = `
      query GetPostBySlug($slug: String!) {
        postBy(slug: $slug) {
          id
          databaseId
          title
          slug
          content(format: RAW)
          excerpt(format: RAW)
          date
          modified
          featuredImage {
            node {
              sourceUrl
              altText
              title
            }
          }
          author {
            node {
              id
              name
              url
              avatar {
                url
              }
            }
          }
          categories(first: 10) {
            edges {
              node {
                id
                name
                slug
              }
            }
          }
          tags(first: 10) {
            edges {
              node {
                id
                name
                slug
              }
            }
          }
        }
      }
    `;

    interface GraphQLPostResponse {
      postBy: {
        id: string;
        databaseId: number;
        title: string;
        slug: string;
        content: string;
        excerpt: string;
        date: string;
        modified: string;
        featuredImage?: {
          node: {
            sourceUrl: string;
            altText: string;
            title: string;
          };
        };
        author?: {
          node: {
            id: string;
            name: string;
            url: string;
            avatar: { url: string };
          };
        };
        categories: {
          edges: Array<{
            node: {
              id: string;
              name: string;
              slug: string;
            };
          }>;
        };
        tags: {
          edges: Array<{
            node: {
              id: string;
              name: string;
              slug: string;
            };
          }>;
        };
      } | null;
    }

    try {
      const data = await this.fetchGraphQL<GraphQLPostResponse>(query, {
        slug,
      });
      return data.postBy ? this.transformPost(data.postBy) : null;
    } catch {
      return null;
    }
  }

  /**
   * Get all posts (paginated)
   */
  async getAllPosts(): Promise<BlogPost[]> {
    const allPosts: BlogPost[] = [];
    let hasMore = true;
    let page = 1;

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

  /**
   * Get categories with post counts
   */
  async getCategories(): Promise<Category[]> {
    const query = `
      query GetCategories {
        categories(first: 100, where: { hideEmpty: true }) {
          edges {
            node {
              id
              databaseId
              name
              slug
              description
              count
            }
          }
        }
      }
    `;

    interface GraphQLCategoriesResponse {
      categories: {
        edges: Array<{
          node: {
            id: string;
            databaseId: number;
            name: string;
            slug: string;
            description: string;
            count: number;
          };
        }>;
      };
    }

    try {
      const data = await this.fetchGraphQL<GraphQLCategoriesResponse>(query);

      return data.categories.edges.map((edge) => ({
        id: edge.node.databaseId,
        name: edge.node.name,
        slug: edge.node.slug,
        description: edge.node.description || "",
        count: edge.node.count,
      }));
    } catch {
      return [];
    }
  }

  /**
   * Get posts by category
   */
  async getPostsByCategory(categorySlug: string): Promise<BlogPost[]> {
    const query = `
      query GetPostsByCategory($categorySlug: String!) {
        posts(
          first: 100
          where: {
            categoryName: $categorySlug
            status: PUBLISH
          }
        ) {
          edges {
            node {
              id
              databaseId
              title
              slug
              content(format: RAW)
              excerpt(format: RAW)
              date
              modified
              featuredImage {
                node {
                  sourceUrl
                  altText
                  title
                }
              }
              author {
                node {
                  id
                  name
                  url
                  avatar {
                    url
                  }
                }
              }
              categories(first: 10) {
                edges {
                  node {
                    id
                    name
                    slug
                  }
                }
              }
              tags(first: 10) {
                edges {
                  node {
                    id
                    name
                    slug
                  }
                }
              }
            }
          }
        }
      }
    `;

    interface GraphQLPostsResponse {
      posts: {
        edges: Array<{
          node: {
            id: string;
            databaseId: number;
            title: string;
            slug: string;
            content: string;
            excerpt: string;
            date: string;
            modified: string;
            featuredImage?: {
              node: {
                sourceUrl: string;
                altText: string;
                title: string;
              };
            };
            author?: {
              node: {
                id: string;
                name: string;
                url: string;
                avatar: { url: string };
              };
            };
            categories: {
              edges: Array<{
                node: {
                  id: string;
                  name: string;
                  slug: string;
                };
              }>;
            };
            tags: {
              edges: Array<{
                node: {
                  id: string;
                  name: string;
                  slug: string;
                };
              }>;
            };
          };
        }>;
      };
    }

    try {
      const data = await this.fetchGraphQL<GraphQLPostsResponse>(query, {
        categorySlug,
      });

      return data.posts.edges.map((edge) =>
        this.transformPost(edge.node)
      );
    } catch {
      return [];
    }
  }

  /**
   * Get posts by tag
   */
  async getPostsByTag(tagSlug: string): Promise<BlogPost[]> {
    const query = `
      query GetPostsByTag($tagSlug: String!) {
        posts(
          first: 100
          where: {
            tagSlug: $tagSlug
            status: PUBLISH
          }
        ) {
          edges {
            node {
              id
              databaseId
              title
              slug
              content(format: RAW)
              excerpt(format: RAW)
              date
              modified
              featuredImage {
                node {
                  sourceUrl
                  altText
                  title
                }
              }
              author {
                node {
                  id
                  name
                  url
                  avatar {
                    url
                  }
                }
              }
              categories(first: 10) {
                edges {
                  node {
                    id
                    name
                    slug
                  }
                }
              }
              tags(first: 10) {
                edges {
                  node {
                    id
                    name
                    slug
                  }
                }
              }
            }
          }
        }
      }
    `;

    interface GraphQLPostsResponse {
      posts: {
        edges: Array<{
          node: {
            id: string;
            databaseId: number;
            title: string;
            slug: string;
            content: string;
            excerpt: string;
            date: string;
            modified: string;
            featuredImage?: {
              node: {
                sourceUrl: string;
                altText: string;
                title: string;
              };
            };
            author?: {
              node: {
                id: string;
                name: string;
                url: string;
                avatar: { url: string };
              };
            };
            categories: {
              edges: Array<{
                node: {
                  id: string;
                  name: string;
                  slug: string;
                };
              }>;
            };
            tags: {
              edges: Array<{
                node: {
                  id: string;
                  name: string;
                  slug: string;
                };
              }>;
            };
          };
        }>;
      };
    }

    try {
      const data = await this.fetchGraphQL<GraphQLPostsResponse>(query, {
        tagSlug,
      });

      return data.posts.edges.map((edge) =>
        this.transformPost(edge.node)
      );
    } catch {
      return [];
    }
  }

  /**
   * Transform GraphQL post to internal BlogPost format
   */
  private transformPost(post: {
    id: string;
    databaseId: number;
    title: string;
    slug: string;
    content: string;
    excerpt: string;
    date: string;
    modified: string;
    featuredImage?: {
      node: {
        sourceUrl: string;
        altText: string;
        title: string;
      };
    };
    author?: {
      node: {
        id: string;
        name: string;
        url: string;
        avatar: { url: string };
      };
    };
    categories: {
      edges: Array<{
        node: {
          id: string;
          name: string;
          slug: string;
        };
      }>;
    };
    tags: {
      edges: Array<{
        node: {
          id: string;
          name: string;
          slug: string;
        };
      }>;
    };
  }): BlogPost {
    return {
      id: post.databaseId,
      slug: post.slug,
      title: post.title,
      content: post.content,
      excerpt: this.stripHtml(post.excerpt),
      date: new Date(post.date),
      modified: new Date(post.modified),
      author: post.author?.node.name,
      authorUrl: post.author?.node.url,
      authorAvatar: post.author?.node.avatar?.url,
      featuredImage: post.featuredImage?.node.sourceUrl,
      featuredImageAlt: post.featuredImage?.node.altText,
      categories: post.categories.edges.map((cat) => cat.node.slug),
      tags: post.tags.edges.map((tag) => tag.node.slug),
      url: `${config.blog.siteUrl}/posts/${post.slug}`,
    };
  }

  /**
   * Strip HTML tags from text
   */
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

  /**
   * Helper to calculate cursor for pagination
   */
  private getCursor(page: number, perPage: number): string {
    // In a real scenario, you'd use the actual endCursor from previous response
    // This is a simplified version
    return Buffer.from(`offset:${(page - 1) * perPage}`).toString("base64");
  }
}

export const wpGraphQLClient = new WPGraphQLClient();
