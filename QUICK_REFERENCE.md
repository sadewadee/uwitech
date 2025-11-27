# Quick Reference - Uwitech Blog Commands

## ⚡ Quick Start (5 minutes)

```bash
# 1. Setup
bun install
cp .env.example .env.local
# Edit .env.local with your WordPress URL

# 2. Build
bun run build

# 3. Test
bun run serve
# Visit http://localhost:3000
```

## 📋 Commands Reference

### Development

```bash
# Auto-rebuild on file changes
bun run dev

# Start local server on port 3000
bun run serve

# Build once and generate static site
bun run build

# Just generate (same as build)
bun run generate
```

### Ports

- **3000** - Development server (bun run serve)
- Configurable via `PORT` environment variable

## 📁 Important Files to Edit

| File | Purpose |
|------|---------|
| `.env.local` | WordPress URL, site settings |
| `src/config.ts` | Blog configuration |
| `static/assets/css/main.css` | Styling |
| `static/assets/js/main.js` | JavaScript |
| `src/template.ts` | HTML templates |

## 🔧 Configuration

### Basic Setup (.env.local)

```env
WORDPRESS_URL=https://your-wordpress-site.com
SITE_URL=https://uwitech.com
```

### Advanced (src/config.ts)

```typescript
// Blog title and description
blog: {
  title: "Uwitech Blog",
  description: "Your description",
  siteUrl: "https://uwitech.com",
  language: "id", // Indonesian
}

// Posts per page on homepage
seo: {
  postsPerPage: 10,
}

// Build settings
build: {
  outputDir: "./dist",
  minifyHtml: true,
}
```

## 📊 Project Files

### TypeScript Files (src/)
- `config.ts` - Configuration
- `types.ts` - Type definitions
- `wordpress.ts` - WordPress API client
- `template.ts` - HTML templates (2000+ lines)
- `generate.ts` - Static generator
- `build.ts` - Build script
- `serve.ts` - Dev server
- `dev.ts` - File watcher

### Styling (static/assets/)
- `css/main.css` - All styles (700+ lines)
- `js/main.js` - Interactivity (200+ lines)

### Documentation
- `README.md` - Full documentation
- `GETTING_STARTED.md` - Step-by-step guide
- `WORDPRESS_SETUP.md` - WordPress config
- `PROJECT_SUMMARY.md` - Architecture overview
- `QUICK_REFERENCE.md` - This file

## 📄 Generated Pages

After `bun run build`, you get:

```
dist/
├── index.html              # Homepage
├── posts/
│   ├── post-slug-1.html   # Individual posts
│   └── post-slug-2.html
├── category/
│   ├── technology/         # Category archives
│   └── lifestyle/
├── tag/
│   ├── bun/               # Tag pages
│   └── wordpress/
├── archive/
│   └── index.html         # All posts
├── sitemap.xml            # SEO sitemap
├── robots.txt             # Search engines
└── assets/
    ├── css/main.css
    ├── js/main.js
    └── images/
```

## 🎨 Design Customization

### Colors
Edit `static/assets/css/main.css`:

```css
:root {
  --color-accent: #ff6b35;      /* Orange accent */
  --color-black: #0a0a0a;       /* Dark background */
  --color-white: #ffffff;       /* Text */
}
```

### Fonts
```css
:root {
  --font-display: "Playfair Display", serif;      /* Headlines */
  --font-body: "Source Sans Pro", sans-serif;     /* Body text */
}
```

### Spacing
```css
:root {
  --spacing-sm: 1rem;           /* 16px */
  --spacing-md: 1.5rem;         /* 24px */
  --spacing-lg: 2rem;           /* 32px */
  --spacing-xl: 3rem;           /* 48px */
}
```

## 🧪 Testing

### Test WordPress Connection
```bash
# Check if WordPress REST API is accessible
curl https://your-site.com/wp-json/wp/v2/posts?per_page=1

# Should return JSON with posts
```

### Test Local Site
```bash
bun run serve
# Open http://localhost:3000

# Check pages:
# - http://localhost:3000/               (homepage)
# - http://localhost:3000/posts/slug     (single post)
# - http://localhost:3000/archive/       (all posts)
# - http://localhost:3000/category/tech  (by category)
# - http://localhost:3000/sitemap.xml    (sitemap)
```

## 🚨 Troubleshooting

| Issue | Solution |
|-------|----------|
| WordPress not found | Check `WORDPRESS_URL` in `.env.local` |
| No posts showing | Publish posts in WordPress, not draft |
| Styles missing | Run `bun run build` to copy static files |
| Slow build | Reduce `postsPerPage` in `config.ts` |
| Port 3000 in use | Kill process or set `PORT=3001` |

## 📈 Performance Checklist

- [ ] WordPress posts published and public
- [ ] Featured images added to posts
- [ ] Categories and tags assigned
- [ ] Build completes < 5 seconds
- [ ] Site loads < 500ms locally
- [ ] Images loading lazily
- [ ] Mobile responsive on small screens
- [ ] SEO files generated (sitemap.xml, robots.txt)

## 🚀 Deployment

### Netlify
```bash
netlify login
netlify deploy --prod --dir=dist
```

### Vercel
```bash
vercel --prod
```

### GitHub Pages
Push code, GitHub Actions auto-deploys to Pages

### Manual (FTP, S3, etc.)
Upload contents of `dist/` folder

## 📊 Build Output

When you run `bun run build`:

```
🚀 Starting static site generation...
📡 Fetching posts from WordPress...
✓ Fetched 24 posts

📄 Generating pages...
  → Generating homepage...
  → Generating 24 post pages...
  → Generating archive page...
  → Generating 5 category pages...

🔍 Generating SEO files...
  → Generating sitemap.xml...
  → Generating robots.txt...

✨ Site generation complete!
📂 Output: ./dist/ directory
```

## 🔗 Environment Variables

```bash
# WordPress
WORDPRESS_URL=https://your-site.com    # Required
WORDPRESS_VERIFY_SSL=true              # SSL verification

# Blog
SITE_URL=https://uwitech.com           # Your blog URL
SITE_TITLE="Uwitech Blog"              # Blog title
SITE_DESCRIPTION="Your description"    # Meta description
SITE_LANGUAGE=id                       # Language code

# Build
BUILD_OUTPUT_DIR=./dist                # Output folder
MINIFY_HTML=true                       # Compress HTML
ENABLE_CACHE=true                      # Cache API responses

# Development
NODE_ENV=development                   # dev or production
PORT=3000                              # Dev server port
```

## 📚 Helpful Links

- 📖 [Full README](README.md)
- 🚀 [Getting Started Guide](GETTING_STARTED.md)
- 🔌 [WordPress Setup](WORDPRESS_SETUP.md)
- 🏗️ [Architecture Overview](PROJECT_SUMMARY.md)
- 🐰 [Bun Official Docs](https://bun.sh/docs)
- 🔗 [WordPress REST API](https://developer.wordpress.org/rest-api/)

## ✅ Common Tasks

### Rebuild after WordPress changes
```bash
bun run build
bun run serve  # Optional: test locally
```

### Customize site title
Edit `.env.local`:
```env
SITE_TITLE="My Amazing Blog"
SITE_DESCRIPTION="Blog description"
```

### Change colors
Edit `static/assets/css/main.css` (CSS variables at top)

### Add custom JavaScript
Edit `static/assets/js/main.js`

### Modify post layout
Edit `postCard()` function in `src/template.ts`

### Change homepage layout
Edit `homepage()` function in `src/template.ts`

## 🎯 File Organization Guide

**Don't edit:**
- `dist/` folder (regenerated each build)

**Do edit:**
- `src/` - TypeScript source code
- `static/` - CSS, JS, images
- `.env.local` - Settings
- `src/config.ts` - Blog configuration

## 💼 Production Checklist

- [ ] WordPress site configured properly
- [ ] All posts have titles, content, featured images
- [ ] Categories and tags assigned
- [ ] Environment variables set (.env.local)
- [ ] `bun run build` runs without errors
- [ ] Local test passes (`bun run serve`)
- [ ] Hosting/CDN configured
- [ ] DNS pointing to correct address
- [ ] SSL certificate installed
- [ ] Monitoring/analytics set up (optional)

---

**Tip**: Save this file in your browser bookmarks for quick reference! 📌

Last updated: November 2025
