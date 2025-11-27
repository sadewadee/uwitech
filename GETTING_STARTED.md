# Getting Started with Uwitech Blog

Welcome! This guide will walk you through setting up your headless WordPress blog with static site generation.

## Step 1: Prerequisites

Make sure you have:

1. **Bun installed** - [Download from bun.sh](https://bun.sh)
   ```bash
   # Verify installation
   bun --version
   ```

2. **A WordPress site** with:
   - REST API enabled (WordPress 4.7+)
   - At least one published post
   - Featured images (optional, but recommended)

3. **Basic command line knowledge** - You'll be running a few commands

## Step 2: Setup

### 1. Clone or Download

```bash
cd /path/to/uwitech-blog
```

### 2. Install Dependencies

```bash
bun install
```

### 3. Configure WordPress Connection

```bash
cp .env.example .env.local
```

Edit `.env.local` and set your WordPress URL:

```env
WORDPRESS_URL=https://your-wordpress-site.com
SITE_URL=https://uwitech.com
```

Replace:
- `https://your-wordpress-site.com` with your actual WordPress site URL
- `https://uwitech.com` with your blog's public URL

## Step 3: Build Your Site

```bash
bun run build
```

This command will:
1. ✅ Connect to your WordPress site
2. ✅ Fetch all published posts
3. ✅ Extract categories and tags
4. ✅ Generate HTML pages for everything:
   - Homepage with recent posts
   - Individual post pages
   - Category archive pages
   - Tag pages
   - sitemap.xml
   - robots.txt

**Output**: All generated files go to `./dist/`

### Build Output Example

```
🚀 Starting static site generation...
📡 Fetching posts from WordPress...
✓ Fetched 24 posts
📡 Fetching categories...
✓ Fetched 5 categories

📄 Generating pages...
  → Generating homepage...
  → Generating 24 post pages...
  → Generating archive page...
  → Generating 5 category pages...
  → Generating 8 tag pages...

🔍 Generating SEO files...
  → Generating sitemap.xml...
  → Generating robots.txt...

✨ Site generation complete!
📊 Summary:
   - Posts: 24
   - Categories: 5
   - Tags: 8
   - Build time: 2025-11-28T14:32:45Z
```

## Step 4: Test Locally

```bash
bun run serve
```

Visit `http://localhost:3000` in your browser to preview your site!

### What to Check

- [ ] Homepage loads with your blog title and posts
- [ ] Click on a post to read the full article
- [ ] Try the category sidebar filters
- [ ] Check the archive page (`/archive`)
- [ ] View a category page (`/category/your-category`)

## Step 5: Deploy to Production

### Option A: Netlify (Recommended)

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=dist
```

### Option B: Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Option C: Traditional Hosting

1. Build locally: `bun run build`
2. Upload the `dist/` folder to your server via FTP
3. Done! No server-side code needed.

### Option D: GitHub Pages

1. Push your code to GitHub
2. In GitHub Settings → Actions → General, enable "Read and write permissions"
3. Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy
on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: oven-sh/setup-bun@v1
      - run: bun install
      - run: bun run build
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

## Step 6: Setup Automatic Rebuilds (Optional)

To automatically rebuild your site when posts change in WordPress:

### Using GitHub Actions + Scheduled Builds

Create `.github/workflows/scheduled-build.yml`:

```yaml
name: Scheduled Build
on:
  schedule:
    - cron: '0 0 * * *' # Daily at midnight
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: oven-sh/setup-bun@v1
      - run: bun install
      - run: bun run build
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

### Using Netlify Webhooks

1. In WordPress, install a Webhook plugin
2. Set webhook to trigger on post publish
3. Point webhook to: `https://api.netlify.com/build_hooks/YOUR_HOOK_ID`
4. Every time you publish a post, your site rebuilds automatically!

## Development Workflow

### Watching for Changes

```bash
# Auto-rebuild when you modify files
bun run dev
```

This watches for changes in:
- `src/` - TypeScript source code
- `static/` - CSS, JavaScript, images
- `templates/` - HTML templates

### Common Development Tasks

#### Modify Styles

Edit `static/assets/css/main.css` and rebuild:
```bash
bun run build
bun run serve
```

#### Change Templates

Edit functions in `src/template.ts` and rebuild

#### Update Configuration

Edit `src/config.ts` for settings like:
- Posts per page
- Blog title
- SEO options
- Cache settings

## Customization

### Changing the Design

Edit `static/assets/css/main.css`:

```css
:root {
  /* Change accent color from orange to something else */
  --color-accent: #ff6b35; /* Change this */

  /* Change fonts */
  --font-display: "Playfair Display", serif;
  --font-body: "Source Sans Pro", sans-serif;
}
```

### Adding Custom Sections

Edit `src/template.ts` to add new sections to pages:

```typescript
static homepage(posts: BlogPost[], categories: Category[]): string {
  const content = `
    ${this.header()}
    <!-- Add custom section here -->
    <section class="my-section">
      <!-- Your content -->
    </section>
    ${this.footer()}
  `;
  return this.baseHtml("Home", content);
}
```

### Changing Post Display

Customize `postCard()` method in `src/template.ts` to change how posts appear on listing pages.

## Troubleshooting

### Issue: "Cannot connect to WordPress"

**Solution:**
```bash
# Check if WordPress is accessible
curl https://your-wordpress-site.com/wp-json/wp/v2/posts?per_page=1

# You should get JSON response. If not:
# - Check WORDPRESS_URL in .env.local
# - Verify WordPress is online
# - Check for SSL certificate issues
```

### Issue: "No posts found"

**Solution:**
- Publish at least one post in WordPress
- Make sure it's not in Draft status
- Check: WordPress Admin → Posts → Published count

### Issue: Build takes too long

**Solution:**
```bash
# Edit src/config.ts and reduce postsPerPage
export const config = {
  seo: {
    postsPerPage: 10, // Change from 100 to 10
  }
}

# Then rebuild
bun run build
```

### Issue: Styles not appearing

**Solution:**
```bash
# Rebuild to copy static files
bun run build

# Check dist/assets/css/main.css exists
ls -la dist/assets/css/

# If missing, copy manually
cp -r static/* dist/
```

## Next Steps

1. ✅ **Publish your first post** in WordPress
2. ✅ **Rebuild** your site: `bun run build`
3. ✅ **Deploy** to your hosting
4. ✅ **Share** your blog with the world!

## Need Help?

- 📖 Read [README.md](./README.md) for detailed documentation
- 🐛 Check [Troubleshooting](#troubleshooting) above
- 💬 Create an issue on GitHub
- 📧 Contact support

## Key Concepts

### Static Site Generation

Your blog is **pre-rendered** as static HTML files. This means:
- ⚡ Lightning-fast load times
- 📈 Better SEO scores
- 🔒 More secure (no databases exposed)
- 💰 Cheaper hosting (any static file host works)

### Headless WordPress

WordPress powers your content, but doesn't serve the front-end:
- ✏️ Use WordPress to manage content
- 🔌 Your blog pulls posts via REST API
- 🎨 Complete design freedom
- ⚙️ Independent from WordPress updates

### Build Process

```
WordPress → Fetch Posts → Generate HTML → Deploy to Web
   (CMS)        (Bun)       (Static Files)   (Any Host)
```

---

**Enjoy your blazing-fast blog!** 🚀

Last updated: November 2025
