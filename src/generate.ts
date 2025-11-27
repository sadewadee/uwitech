import { wpClient } from "./wordpress";
import { TemplateGenerator } from "./template";
import { config } from "./config";
import * as fs from "fs";
import * as path from "path";
import type { BlogPost, Category, SiteData } from "./types";

export class StaticGenerator {
  private outputDir: string;
  private data: SiteData = {
    blog: [],
    categories: [],
    tags: [],
    buildDate: new Date(),
  };

  constructor() {
    this.outputDir = config.build.outputDir;
    this.ensureOutputDir();
  }

  private ensureOutputDir(): void {
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
    // Create subdirectories
    const dirs = ["posts", "category", "tag", "assets/css", "assets/js"];
    for (const dir of dirs) {
      const fullPath = path.join(this.outputDir, dir);
      if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
      }
    }
  }

  async generate(): Promise<void> {
    console.log("🚀 Starting static site generation...");
    console.log(`📁 Output directory: ${this.outputDir}`);

    try {
      // Fetch data from WordPress
      console.log("📡 Fetching posts from WordPress...");
      this.data.blog = await wpClient.getAllPosts();
      console.log(`✓ Fetched ${this.data.blog.length} posts`);

      console.log("📡 Fetching categories...");
      this.data.categories = await wpClient.getCategories();
      console.log(`✓ Fetched ${this.data.categories.length} categories`);

      // Extract and count tags
      const tagMap = new Map<string, number>();
      for (const post of this.data.blog) {
        for (const tag of post.tags) {
          tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
        }
      }
      this.data.tags = Array.from(tagMap.entries()).map(([name, count]) => ({
        name,
        slug: name.toLowerCase().replace(/\s+/g, "-"),
        count,
      }));
      console.log(`✓ Extracted ${this.data.tags.length} tags`);

      // Generate pages
      console.log("\n📄 Generating pages...");
      await this.generateHomepage();
      await this.generatePosts();
      await this.generateArchive();
      await this.generateCategories();
      await this.generateTags();

      // Generate SEO files
      console.log("\n🔍 Generating SEO files...");
      await this.generateSitemap();
      await this.generateRobotsTxt();

      // Copy static assets
      console.log("\n📦 Setting up assets...");
      await this.copyAssets();

      console.log("\n✨ Site generation complete!");
      console.log(`📊 Summary:`);
      console.log(`   - Posts: ${this.data.blog.length}`);
      console.log(`   - Categories: ${this.data.categories.length}`);
      console.log(`   - Tags: ${this.data.tags.length}`);
      console.log(`   - Build time: ${new Date().toISOString()}`);
    } catch (error) {
      console.error("❌ Generation failed:", error);
      throw error;
    }
  }

  private async generateHomepage(): Promise<void> {
    console.log("  → Generating homepage...");
    const html = TemplateGenerator.homepage(this.data.blog, this.data.categories);
    this.writeFile("index.html", html);
  }

  private async generatePosts(): Promise<void> {
    console.log(`  → Generating ${this.data.blog.length} post pages...`);

    for (let i = 0; i < this.data.blog.length; i++) {
      const post = this.data.blog[i];
      const relatedPosts = this.data.blog.filter(
        (p) => p.id !== post.id && Math.random() < 0.5
      );

      const html = TemplateGenerator.singlePost(post, relatedPosts);
      this.writeFile(`posts/${post.slug}.html`, html);

      if ((i + 1) % 10 === 0) {
        process.stdout.write(`    ✓ ${i + 1}/${this.data.blog.length}\r`);
      }
    }
    console.log(`    ✓ All ${this.data.blog.length} posts generated`);
  }

  private async generateArchive(): Promise<void> {
    console.log("  → Generating archive page...");
    const html = TemplateGenerator.archivePage(
      this.data.blog,
      "Archive",
      "All blog posts"
    );
    this.writeFile("archive/index.html", html);
  }

  private async generateCategories(): Promise<void> {
    console.log(`  → Generating ${this.data.categories.length} category pages...`);

    for (const category of this.data.categories) {
      const posts = this.data.blog.filter((p) =>
        p.categories.includes(category.slug)
      );

      const html = TemplateGenerator.archivePage(
        posts,
        `${category.name} Posts`,
        category.description
      );

      this.writeFile(`category/${category.slug}/index.html`, html);
    }
    console.log(`    ✓ All ${this.data.categories.length} categories generated`);
  }

  private async generateTags(): Promise<void> {
    console.log(`  → Generating ${this.data.tags.length} tag pages...`);

    for (const tag of this.data.tags) {
      const posts = this.data.blog.filter((p) => p.tags.includes(tag.name));

      const html = TemplateGenerator.archivePage(
        posts,
        `Posts tagged with "${tag.name}"`,
        `Showing ${posts.length} posts`
      );

      this.writeFile(`tag/${tag.slug}/index.html`, html);
    }
    console.log(`    ✓ All ${this.data.tags.length} tags generated`);
  }

  private async generateSitemap(): Promise<void> {
    console.log("  → Generating sitemap.xml...");
    const sitemap = TemplateGenerator.sitemap(this.data.blog, this.data.categories);
    this.writeFile("sitemap.xml", sitemap);
  }

  private async generateRobotsTxt(): Promise<void> {
    console.log("  → Generating robots.txt...");
    const robots = TemplateGenerator.robotsTxt();
    this.writeFile("robots.txt", robots);
  }

  private async copyAssets(): Promise<void> {
    const staticDir = config.build.staticDir;
    if (fs.existsSync(staticDir)) {
      this.copyDirRecursive(staticDir, this.outputDir);
      console.log("  ✓ Static assets copied");
    }
  }

  private writeFile(filePath: string, content: string): void {
    const fullPath = path.join(this.outputDir, filePath);
    const dir = path.dirname(fullPath);

    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // Minify HTML if enabled
    let finalContent = content;
    if (config.seo.minifyHtml) {
      finalContent = content
        .replace(/>\s+</g, "><")
        .replace(/\n/g, "")
        .replace(/\s+/g, " ");
    }

    fs.writeFileSync(fullPath, finalContent, "utf-8");
  }

  private copyDirRecursive(src: string, dest: string): void {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }

    const files = fs.readdirSync(src);
    for (const file of files) {
      const srcFile = path.join(src, file);
      const destFile = path.join(dest, file);
      const stat = fs.statSync(srcFile);

      if (stat.isDirectory()) {
        this.copyDirRecursive(srcFile, destFile);
      } else {
        fs.copyFileSync(srcFile, destFile);
      }
    }
  }
}

// Run generator
if (import.meta.main) {
  const generator = new StaticGenerator();
  await generator.generate();
}
