import { config } from "./config";
import type { BlogPost, Category, SiteData } from "./types";

export class TemplateGenerator {
  /**
   * Generate base HTML structure
   */
  static baseHtml(title: string, content: string, meta: Record<string, string> = {}): string {
    const defaultMeta = {
      description: config.blog.description,
      ogImage: `${config.blog.siteUrl}/og-image.jpg`,
      ogType: "website",
      ...meta,
    };

    return `<!DOCTYPE html>
<html lang="${config.blog.language}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">

    <!-- Primary Meta Tags -->
    <title>${this.escapeHtml(title)} | ${config.blog.title}</title>
    <meta name="title" content="${this.escapeHtml(title)} | ${config.blog.title}">
    <meta name="description" content="${this.escapeHtml(defaultMeta.description)}">
    <meta name="keywords" content="blog, technology, insights">
    <meta name="author" content="${config.blog.author}">
    <meta name="language" content="${config.blog.language}">

    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="${defaultMeta.ogType}">
    <meta property="og:url" content="${config.blog.siteUrl}">
    <meta property="og:title" content="${this.escapeHtml(title)} | ${config.blog.title}">
    <meta property="og:description" content="${this.escapeHtml(defaultMeta.description)}">
    <meta property="og:image" content="${defaultMeta.ogImage}">

    <!-- Twitter -->
    <meta property="twitter:card" content="summary_large_image">
    <meta property="twitter:url" content="${config.blog.siteUrl}">
    <meta property="twitter:title" content="${this.escapeHtml(title)} | ${config.blog.title}">
    <meta property="twitter:description" content="${this.escapeHtml(defaultMeta.description)}">
    <meta property="twitter:image" content="${defaultMeta.ogImage}">

    <!-- Preconnect to external resources -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

    <!-- Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Source+Sans+Pro:wght@400;600;700&display=swap" rel="stylesheet">

    <!-- Styles -->
    <link rel="stylesheet" href="/assets/css/main.css">

    <!-- Canonical -->
    <link rel="canonical" href="${config.blog.siteUrl}">

    <!-- Favicon -->
    <link rel="icon" type="image/x-icon" href="/favicon.ico">
</head>
<body>
    ${content}
    <script src="/assets/js/main.js" defer></script>
</body>
</html>`;
  }

  /**
   * Generate header/navigation
   */
  static header(): string {
    return `
    <header class="site-header">
        <nav class="navbar">
            <div class="container">
                <div class="nav-brand">
                    <h1><a href="/">${config.blog.title}</a></h1>
                    <p class="tagline">${config.blog.description}</p>
                </div>
                <ul class="nav-links">
                    <li><a href="/">Home</a></li>
                    <li><a href="/archive">Archive</a></li>
                    <li><a href="/about">About</a></li>
                </ul>
            </div>
        </nav>
    </header>
    `;
  }

  /**
   * Generate footer
   */
  static footer(): string {
    const year = new Date().getFullYear();
    return `
    <footer class="site-footer">
        <div class="container">
            <p>&copy; ${year} ${config.blog.title}. Built with Bun + Static Generation.</p>
            <p>Speed optimized for SEO & Performance</p>
        </div>
    </footer>
    `;
  }

  /**
   * Generate homepage with post listings
   */
  static homepage(posts: BlogPost[], categories: Category[]): string {
    const postsHtml = posts
      .slice(0, config.seo.postsPerPage)
      .map((post) => this.postCard(post))
      .join("");

    const content = `
    <main class="site-main">
        ${this.header()}

        <section class="hero">
            <div class="container">
                <h1 class="hero-title">Welcome to ${config.blog.title}</h1>
                <p class="hero-subtitle">${config.blog.description}</p>
            </div>
        </section>

        <section class="posts-section">
            <div class="container">
                <aside class="sidebar">
                    <div class="widget categories-widget">
                        <h3>Categories</h3>
                        <ul>
                            ${categories
                              .map(
                                (cat) => `
                            <li>
                                <a href="/category/${cat.slug}">
                                    ${cat.name} <span class="count">(${cat.count})</span>
                                </a>
                            </li>
                            `
                              )
                              .join("")}
                        </ul>
                    </div>
                </aside>

                <div class="posts-grid">
                    ${postsHtml}
                </div>
            </div>
        </section>

        ${this.footer()}
    </main>
    `;

    return this.baseHtml(config.blog.title, content);
  }

  /**
   * Generate single post page
   */
  static singlePost(post: BlogPost, relatedPosts: BlogPost[]): string {
    const content = `
    <main class="site-main">
        ${this.header()}

        <article class="post-article">
            <div class="container">
                <header class="post-header">
                    <h1 class="post-title">${this.escapeHtml(post.title)}</h1>
                    <div class="post-meta">
                        <time datetime="${post.date.toISOString()}">${this.formatDate(post.date)}</time>
                        ${post.author ? `<span class="author">By ${post.author}</span>` : ""}
                    </div>
                </header>

                ${post.featuredImage ? `
                <figure class="post-featured-image">
                    <img
                        src="${post.featuredImage}"
                        alt="${this.escapeHtml(post.featuredImageAlt || post.title)}"
                        loading="lazy"
                    >
                </figure>
                ` : ""}

                <div class="post-content">
                    ${post.content}
                </div>

                <footer class="post-footer">
                    ${post.tags.length > 0 ? `
                    <div class="post-tags">
                        <strong>Tags:</strong>
                        ${post.tags.map((tag) => `<a href="/tag/${tag}" class="tag">#${tag}</a>`).join("")}
                    </div>
                    ` : ""}
                </footer>
            </div>
        </article>

        ${relatedPosts.length > 0 ? `
        <section class="related-posts">
            <div class="container">
                <h2>Related Posts</h2>
                <div class="posts-grid">
                    ${relatedPosts.slice(0, 3).map((p) => this.postCard(p)).join("")}
                </div>
            </div>
        </section>
        ` : ""}

        ${this.footer()}
    </main>
    `;

    return this.baseHtml(post.title, content, {
      description: post.excerpt,
      ogImage: post.featuredImage || "",
    });
  }

  /**
   * Generate archive/listing page
   */
  static archivePage(
    posts: BlogPost[],
    title: string,
    description: string
  ): string {
    const postsHtml = posts
      .map((post) => this.postCard(post))
      .join("");

    const content = `
    <main class="site-main">
        ${this.header()}

        <section class="archive-header">
            <div class="container">
                <h1>${this.escapeHtml(title)}</h1>
                ${description ? `<p class="archive-description">${this.escapeHtml(description)}</p>` : ""}
            </div>
        </section>

        <section class="archive-section">
            <div class="container">
                <div class="posts-grid">
                    ${postsHtml}
                </div>
            </div>
        </section>

        ${this.footer()}
    </main>
    `;

    return this.baseHtml(title, content, {
      description: description,
    });
  }

  /**
   * Generate post card component
   */
  static postCard(post: BlogPost): string {
    return `
    <article class="post-card">
        ${post.featuredImage ? `
        <figure class="post-card-image">
            <img
                src="${post.featuredImage}"
                alt="${this.escapeHtml(post.featuredImageAlt || post.title)}"
                loading="lazy"
            >
        </figure>
        ` : `<div class="post-card-placeholder"></div>`}

        <div class="post-card-content">
            <h2 class="post-card-title">
                <a href="${post.url}">${this.escapeHtml(post.title)}</a>
            </h2>

            <p class="post-card-excerpt">${this.escapeHtml(post.excerpt)}</p>

            <div class="post-card-meta">
                <time datetime="${post.date.toISOString()}">${this.formatDate(post.date)}</time>
                ${post.author ? `<span class="author">${post.author}</span>` : ""}
            </div>

            <a href="${post.url}" class="read-more">Read More →</a>
        </div>
    </article>
    `;
  }

  /**
   * Generate sitemap XML
   */
  static sitemap(posts: BlogPost[], categories: Category[]): string {
    const urls = [
      {
        loc: config.blog.siteUrl,
        priority: "1.0",
        changefreq: "weekly",
      },
      ...posts.map((post) => ({
        loc: post.url,
        lastmod: post.modified.toISOString().split("T")[0],
        priority: "0.8",
        changefreq: "monthly",
      })),
      ...categories.map((cat) => ({
        loc: `${config.blog.siteUrl}/category/${cat.slug}`,
        priority: "0.6",
        changefreq: "monthly",
      })),
    ];

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) => `
    <url>
        <loc>${url.loc}</loc>
        ${url.lastmod ? `<lastmod>${url.lastmod}</lastmod>` : ""}
        <changefreq>${url.changefreq}</changefreq>
        <priority>${url.priority}</priority>
    </url>
    `
  )
  .join("")}
</urlset>`;
  }

  /**
   * Generate robots.txt
   */
  static robotsTxt(): string {
    return `User-agent: *
Allow: /
Allow: /posts/
Allow: /category/
Allow: /archive

Disallow: /wp-admin
Disallow: /wp-login
Disallow: /wp-content

Sitemap: ${config.blog.siteUrl}/sitemap.xml

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /`;
  }

  /**
   * Utility: escape HTML special characters
   */
  static escapeHtml(text: string): string {
    const map: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return text.replace(/[&<>"']/g, (char) => map[char]);
  }

  /**
   * Utility: format date
   */
  static formatDate(date: Date): string {
    return date.toLocaleDateString(config.blog.language, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }
}
