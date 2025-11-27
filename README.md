# Uwitech Blog - Headless CMS with Static Site Generation

A blazing-fast, SEO-optimized blog powered by WordPress as a headless CMS and built with Bun for extreme performance. Features automatic static site generation for maximum speed and search engine optimization.

## ✨ Features

- **Headless WordPress Integration**: Pull content from WordPress REST API
- **Static Site Generation**: Pre-render all pages at build time for lightning-fast performance
- **SEO Optimized**:
  - Automatic sitemap.xml generation
  - robots.txt configuration
  - Meta tags and Open Graph support
  - Canonical URLs
  - Structured data ready
- **Performance Focused**:
  - Minimal JavaScript footprint
  - Image lazy loading
  - CSS minification
  - HTML minification
  - Static file caching
- **Beautiful Design**: Brutalist minimalist aesthetic with bold typography and smooth interactions
- **Fully Responsive**: Mobile-first design that looks great on all devices
- **Archive & Category Pages**: Organized browsing by category and tags
- **Automated Build Process**: One-command builds and deployments

## 🚀 Quick Start

### Prerequisites

- [Bun](https://bun.sh/) (v1.0 or higher)
- Node.js 18+ (for compatibility)
- WordPress site with REST API enabled

### Installation

1. **Clone or download the project**

```bash
cd uwitech-blog
```

2. **Install dependencies**

```bash
bun install
```

3. **Configure environment variables**

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your WordPress URL:

```env
WORDPRESS_URL=https://your-wordpress-site.com
SITE_URL=https://uwitech.com
```

4. **Build the static site**

```bash
bun run build
```

This will fetch all posts from WordPress and generate static HTML pages in the `./dist` directory.

5. **Serve locally for testing**

```bash
bun run serve
```

Visit `http://localhost:3000` to preview your site.

## 📝 Available Commands

### Development

```bash
# Watch for changes and rebuild automatically
bun run dev

# Serve the static site locally
bun run serve
```

### Production

```bash
# Build the static site (one-time generation)
bun run build

# Generate static files from command line
bun run generate
```

## 📂 Project Structure

```
uwitech-blog/
├── src/                    # Source TypeScript files
│   ├── config.ts          # Configuration settings
│   ├── types.ts           # TypeScript type definitions
│   ├── wordpress.ts       # WordPress API client
│   ├── template.ts        # HTML template generator
│   ├── generate.ts        # Static site generator
│   ├── build.ts           # Build script
│   ├── serve.ts           # Development server
│   └── dev.ts             # File watcher
├── static/                # Static assets (copied as-is)
│   └── assets/
│       ├── css/           # Stylesheets
│       ├── js/            # JavaScript files
│       └── images/        # Image assets
├── dist/                  # Generated static site (git ignored)
├── templates/             # Additional templates (future use)
├── package.json           # Project dependencies
└── README.md             # This file
```

## 🛠️ Configuration

Edit `src/config.ts` to customize:

- WordPress REST API endpoint
- Blog title, description, and language
- Posts per page
- SEO settings (sitemap, robots.txt)
- Cache TTL
- Output directory

```typescript
export const config = {
  wordpress: {
    baseUrl: "https://your-wordpress-site.com",
    restUrl: "/wp-json/wp/v2",
  },
  blog: {
    title: "Uwitech Blog",
    description: "Your blog description",
    siteUrl: "https://uwitech.com",
  },
  // ... more options
};
```

## 📄 Pages Generated

### Automatic Page Generation

- **Homepage** (`/index.html`) - Latest posts with categories
- **Post Pages** (`/posts/{slug}.html`) - Individual article pages
- **Archive** (`/archive/index.html`) - All posts listing
- **Category Pages** (`/category/{slug}/index.html`) - Posts by category
- **Tag Pages** (`/tag/{slug}/index.html`) - Posts by tag
- **sitemap.xml** - For search engine crawling
- **robots.txt** - Search engine directives

## 🎨 Design System

The blog uses a **Brutalist Minimalist** aesthetic with:

- **Typography**: Playfair Display for headlines, Source Sans Pro for body
- **Colors**: Dark theme with bold orange accent (#ff6b35)
- **Spacing**: Generous whitespace with 8px grid system
- **Animations**: Smooth transitions and scroll-triggered effects
- **Responsive**: Mobile-first design from 480px to 1440px+

### Customizing Styles

Edit `static/assets/css/main.css` to modify:

- Color scheme (CSS variables at the top)
- Typography and fonts
- Spacing and layout
- Animation timings
- Responsive breakpoints

## 🔍 SEO Features

1. **Meta Tags**: Automatic generation of meta descriptions, OG tags, Twitter cards
2. **Sitemap**: XML sitemap for all posts, categories, and tags
3. **Robots.txt**: Proper crawl directives for search engines
4. **Structured Data**: Ready for schema.org markup
5. **Canonical URLs**: Prevent duplicate content issues
6. **Image Lazy Loading**: Improves Core Web Vitals
7. **Performance Metrics**: Built-in performance monitoring

## ⚡ Performance Optimization

- **Static Hosting**: Pre-rendered HTML pages load instantly
- **Minimal JavaScript**: Only 5KB of core JavaScript
- **CSS Minification**: Optimized stylesheets
- **Image Optimization**: Lazy loading with Intersection Observer
- **Caching**: Intelligent cache headers for static assets
- **CDN Ready**: Perfect for Cloudflare, Netlify, Vercel

### Core Web Vitals

The static site is optimized for:
- **LCP** (Largest Contentful Paint): < 1s
- **FID** (First Input Delay): < 100ms
- **CLS** (Cumulative Layout Shift): < 0.1

## 🚢 Deployment

### Netlify

```bash
# Trigger builds automatically
netlify link
netlify deploy --prod --dir=dist
```

### Vercel

```bash
vercel --prod --cwd=.
```

### Traditional Hosting (cPanel, etc.)

1. Run `bun run build` locally
2. Upload the `dist/` folder via FTP
3. No server-side processing needed

### GitHub Pages

```bash
# Add to your GitHub Actions workflow
- run: bun install
- run: bun run build
- uses: actions/upload-artifact@v3
  with:
    name: dist
    path: dist/
```

## 📊 Building from WordPress

The generator fetches:

1. **Posts**: All published posts with content and metadata
2. **Categories**: Category hierarchy and descriptions
3. **Tags**: All post tags with counts
4. **Featured Images**: Automatically embedded in posts
5. **Author Info**: Author name and avatar

### WordPress REST API Endpoints Used

- `GET /wp-json/wp/v2/posts` - Fetch posts
- `GET /wp-json/wp/v2/categories` - Fetch categories
- `GET /wp-json/wp/v2/media` - Fetch media (embedded)

Make sure your WordPress site has:
- REST API enabled (default in WordPress 4.7+)
- Public posts available
- Featured images enabled

## 🔐 Security

- No database credentials exposed
- No sensitive data in build output
- CSP headers configured
- Input sanitization for user content
- XSS protection in template rendering

## 🐛 Troubleshooting

### "WordPress API error: 404"

- Check your `WORDPRESS_URL` in `.env.local`
- Ensure WordPress REST API is accessible
- Verify the domain and SSL certificate

### "No posts found"

- Make sure posts are published (not draft)
- Check WordPress permissions for REST API access
- Verify post type is 'post' (not custom post type)

### Build fails with timeout

- Increase Node.js memory: `NODE_OPTIONS=--max-old-space-size=4096`
- Reduce posts per page in config
- Check WordPress server response time

### Styles not loading

- Run `bun run build` to copy static assets
- Check file paths in generated HTML
- Verify `static/assets/` folder structure

## 📚 Learning Resources

- [Bun Documentation](https://bun.sh/docs)
- [WordPress REST API](https://developer.wordpress.org/rest-api/)
- [Static Site Generation Best Practices](https://web.dev/performance-best-practices-for-static-sites/)
- [SEO for Static Sites](https://developers.google.com/search/docs)

## 🤝 Contributing

Contributions are welcome! Areas for enhancement:

- [ ] Search functionality
- [ ] Related posts algorithm
- [ ] Dark mode toggle
- [ ] Comment system (Disqus/Giscus integration)
- [ ] RSS feed generation
- [ ] PWA support
- [ ] Incremental static regeneration
- [ ] Analytics integration

## 📄 License

MIT License - feel free to use this for your own projects!

## 🙏 Credits

Built with:
- [Bun](https://bun.sh/) - Blazingly fast runtime
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [WordPress REST API](https://developer.wordpress.org/rest-api/) - Headless CMS

---

**Happy blogging!** 🚀

Questions? Create an issue or check the documentation above.
