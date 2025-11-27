// Type definitions for the blog
export interface WordPressPost {
  id: number;
  date: string;
  date_gmt: string;
  modified: string;
  slug: string;
  status: string;
  title: {
    rendered: string;
  };
  content: {
    rendered: string;
    protected: boolean;
  };
  excerpt: {
    rendered: string;
    protected: boolean;
  };
  featured_media: number;
  categories: number[];
  tags: number[];
  author: number;
  link: string;
  _embedded?: {
    author?: Array<{
      id: number;
      name: string;
      url: string;
      avatar_urls: Record<string, string>;
    }>;
    "wp:featuredmedia"?: Array<{
      id: number;
      source_url: string;
      alt_text: string;
      title: { rendered: string };
    }>;
  };
}

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  content: string;
  excerpt: string;
  date: Date;
  modified: Date;
  author?: string;
  authorUrl?: string;
  authorAvatar?: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  categories: string[];
  tags: string[];
  url: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  count: number;
}

export interface SiteData {
  blog: BlogPost[];
  categories: Category[];
  tags: Array<{ name: string; slug: string; count: number }>;
  buildDate: Date;
}

export interface GenerateContext {
  data: SiteData;
  templateDir: string;
  outputDir: string;
}
