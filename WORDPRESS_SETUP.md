# WordPress Setup for Headless Blog

This guide explains how to prepare your WordPress site for use with Uwitech Blog's headless static site generator.

## Prerequisites

- WordPress 5.0 or higher (REST API enabled by default)
- Admin access to WordPress
- Published blog posts with content

## Step 1: Enable REST API (If Not Already Enabled)

The REST API is enabled by default in modern WordPress, but verify it:

### Check if REST API Works

1. Open your browser and visit:
   ```
   https://your-wordpress-site.com/wp-json/
   ```

2. You should see a JSON response with available endpoints. If you see a 404, the REST API is disabled.

### Enable REST API (If Disabled)

If REST API is disabled, add this to your `wp-config.php`:

```php
define( 'REST_API_ENABLED', true );
```

Or use a plugin:
1. Go to WordPress Admin → Plugins → Add New
2. Search for "REST API"
3. Install and activate a REST API plugin

## Step 2: Configure Post Visibility

Make sure your blog posts are publicly accessible via the REST API:

### For Individual Posts

1. Edit a post in WordPress
2. In the right sidebar, find "Visibility"
3. Make sure it's set to **Public** (not Private)
4. Click Publish

### Check REST API Access

Test if your posts are accessible:

```bash
# Replace YOUR_SITE with your WordPress URL
curl https://your-site.com/wp-json/wp/v2/posts

# You should get JSON with your posts
```

## Step 3: Configure Categories & Tags

Your categories and tags should be automatically fetched. To organize them:

1. **WordPress Admin** → Categories
2. Add categories for your blog
3. Assign posts to categories
4. Add descriptions for categories (shown on archive pages)

Do the same for Tags:
1. **WordPress Admin** → Tags
2. Create relevant tags
3. Add descriptions

## Step 4: Setup Featured Images

Featured images appear on blog listings and post pages:

1. Edit a post in WordPress
2. Look for "Featured Image" (usually right sidebar)
3. Click "Set Featured Image"
4. Upload or select an image
5. Update the post

### Recommended Image Sizes

- **Featured images**: 1200×630px (16:9 ratio)
- **Optimal file size**: < 200KB (compress with [TinyPNG](https://tinypng.com))

## Step 5: Configure REST API Endpoints Used

The blog uses these WordPress endpoints:

### Posts Endpoint
```
GET /wp-json/wp/v2/posts
Query parameters:
- page: Pagination (1, 2, 3...)
- per_page: Items per page (default: 10)
- orderby: "date", "title", "modified"
- order: "desc", "asc"
- status: "publish" (only published posts)
- _embed: Include author, featured media
```

### Categories Endpoint
```
GET /wp-json/wp/v2/categories
Query parameters:
- per_page: Items per page
- hide_empty: Hide categories with no posts
```

### Tags Endpoint
```
GET /wp-json/wp/v2/tags
Query parameters:
- per_page: Items per page
- hide_empty: Hide tags with no posts
```

## Step 6: Authentication (Optional)

By default, the blog fetches **public posts only**. If you need to fetch private/draft posts:

### Using Basic Authentication

1. Install [REST API Key Authentication](https://github.com/usefulteam/jwt-authentication-for-wp-rest-api) plugin
2. Generate API keys in WordPress
3. Update your `.env.local`:

```env
WORDPRESS_URL=https://your-site.com
WORDPRESS_USERNAME=your_username
WORDPRESS_PASSWORD=your_app_password
```

4. Update `src/wordpress.ts`:

```typescript
private async fetchWithCache<T>(url: string): Promise<T> {
  const auth = btoa(`${process.env.WORDPRESS_USERNAME}:${process.env.WORDPRESS_PASSWORD}`);

  const response = await fetch(url, {
    headers: {
      "Authorization": `Basic ${auth}`,
      "Accept": "application/json",
    },
  });
  // ... rest of function
}
```

## Step 7: Test the Connection

Once WordPress is configured, test the connection:

```bash
# Test Posts endpoint
curl https://your-site.com/wp-json/wp/v2/posts?per_page=1

# Expected response: JSON array with posts
[
  {
    "id": 1,
    "title": { "rendered": "Your Post Title" },
    "content": { "rendered": "Your post content..." },
    ...
  }
]

# Test Categories endpoint
curl https://your-site.com/wp-json/wp/v2/categories

# Expected: JSON array with categories
[
  {
    "id": 1,
    "name": "Technology",
    "slug": "technology",
    ...
  }
]
```

## Step 8: Optimize WordPress for Headless Use

### Reduce API Response Size

Add to WordPress `functions.php`:

```php
// Remove unnecessary REST API fields for faster responses
add_filter( 'rest_post_collection_params', function( $params ) {
  $params['_fields']['default'] = array(
    'id',
    'date',
    'modified',
    'slug',
    'title',
    'content',
    'excerpt',
    'featured_media',
    'categories',
    'tags',
    'author',
    '_embedded',
  );
  return $params;
});
```

### Cache REST API Responses

Install [REST API Cache](https://wordpress.org/plugins/rest-api-cache/) plugin to speed up API responses

### Enable CORS (If On Different Domain)

If your blog generator is on a different domain, add to `functions.php`:

```php
add_filter('rest_allowed_cors_origins', function( $origins ) {
  $origins[] = 'https://your-blog-generator-domain.com';
  return $origins;
});
```

## Step 9: Configure SSL Certificate

Your WordPress site should use HTTPS (SSL):

1. Check: Visit `https://your-site.com` in a browser
2. Look for the 🔒 lock icon
3. If not present, use [Let's Encrypt](https://letsencrypt.org/) (free)
4. Most hosting providers offer free SSL setup

## Step 10: Test Full Integration

Once everything is configured:

1. Create a test post in WordPress:
   - Title: "Test Post"
   - Content: "This is a test post"
   - Category: Any category
   - Featured Image: Any image
   - Publish it

2. Update your `.env.local`:
   ```env
   WORDPRESS_URL=https://your-site.com
   ```

3. Run the build:
   ```bash
   bun run build
   ```

4. Check if the post appears in `dist/index.html`

## Troubleshooting

### Issue: "Cannot fetch posts from WordPress"

**Check:**
```bash
# 1. Is WordPress accessible?
curl https://your-site.com

# 2. Is REST API enabled?
curl https://your-site.com/wp-json/

# 3. Are there published posts?
curl https://your-site.com/wp-json/wp/v2/posts?per_page=1
```

### Issue: "Posts are fetched but images not showing"

**Solution:**
- Check Featured Image is set on posts
- Verify image URLs are absolute (start with http:// or https://)
- In WordPress: Settings → General → WordPress Address

### Issue: "Categories or tags not appearing"

**Solution:**
```bash
# Check categories endpoint
curl https://your-site.com/wp-json/wp/v2/categories

# Check posts have categories assigned
curl https://your-site.com/wp-json/wp/v2/posts?_embed
```

### Issue: "SSL certificate error"

**Solution:**
In `.env.local`, temporarily allow insecure SSL:
```env
WORDPRESS_VERIFY_SSL=false
```

⚠️ Only for testing! Enable in production.

## Best Practices

### Content Strategy

1. **Use clear titles** - Shows up in SEO and listings
2. **Write good excerpts** - Auto-generated if not provided
3. **Add featured images** - Makes posts more engaging
4. **Organize with categories** - Better navigation
5. **Use relevant tags** - Improves discoverability

### WordPress Settings for Headless

Go to **WordPress Admin** → **Settings** → **General**:

- **WordPress Address**: `https://your-site.com` (with HTTPS)
- **Site Address**: `https://your-site.com`
- **Timezone**: Set correctly
- **Date Format**: ISO 8601 (YYYY-MM-DD)

### Performance

1. Install [WP Super Cache](https://wordpress.org/plugins/wp-super-cache/) or [W3 Total Cache](https://wordpress.org/plugins/w3-total-cache/)
2. Enable image optimization: [Smush](https://wordpress.org/plugins/wp-smushit/)
3. Limit revisions: Add to `wp-config.php`:
   ```php
   define( 'WP_POST_REVISIONS', 3 );
   ```

## API Response Examples

### Sample Post Response
```json
{
  "id": 1,
  "date": "2025-01-15T10:30:00",
  "slug": "my-first-post",
  "title": { "rendered": "My First Post" },
  "content": { "rendered": "<p>Post content here...</p>" },
  "excerpt": { "rendered": "<p>Short excerpt...</p>" },
  "featured_media": 123,
  "categories": [1, 2],
  "tags": [5, 6],
  "author": 1,
  "_embedded": {
    "author": [{
      "id": 1,
      "name": "Admin User",
      "avatar_urls": { "96": "https://..." }
    }],
    "wp:featuredmedia": [{
      "source_url": "https://site.com/image.jpg",
      "alt_text": "Image description"
    }]
  }
}
```

### Sample Category Response
```json
{
  "id": 1,
  "name": "Technology",
  "slug": "technology",
  "description": "Tech articles and updates",
  "count": 15
}
```

## Security Notes

⚠️ **Important:**

1. Never expose WordPress admin URL
2. Keep WordPress updated
3. Use strong passwords
4. Limited API access (public posts only)
5. Use HTTPS everywhere
6. Monitor REST API access logs

## Next Steps

1. ✅ Configure WordPress as described above
2. ✅ Test REST API endpoints in browser/curl
3. ✅ Create sample blog posts
4. ✅ Run `bun run build` to generate your site
5. ✅ Deploy your static site

---

**Your WordPress site is now ready for headless blogging!** 🚀
