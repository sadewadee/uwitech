// Configuration for WordPress Headless CMS
export const config = {
  // WordPress Configuration - Support REST API & GraphQL
  // Change WORDPRESS_API_TYPE to "graphql" to use WPGraphQL (requires plugin)
  wordpress: {
    baseUrl: process.env.WORDPRESS_URL || "https://your-wordpress-site.com",
    // API Type: "rest" (default) or "graphql" (requires WPGraphQL plugin)
    apiType: (process.env.WORDPRESS_API_TYPE || "rest") as "rest" | "graphql",
    // REST API endpoint (for REST API)
    restUrl: "/wp-json/wp/v2",
    // GraphQL endpoint (for WPGraphQL)
    graphqlUrl: "/graphql",
    // Authentication (optional, for private/draft posts)
    auth: {
      enabled: process.env.WORDPRESS_AUTH_ENABLED === "true",
      username: process.env.WORDPRESS_USERNAME || "",
      password: process.env.WORDPRESS_PASSWORD || "",
      verifySSL: process.env.WORDPRESS_VERIFY_SSL !== "false",
    },
  },

  // Blog configuration
  blog: {
    title: "Uwitech Blog",
    description: "Teknologi, insights, dan inovasi dari tim Uwitech",
    author: "Uwitech Team",
    language: "id",
    siteUrl: process.env.SITE_URL || "https://uwitech.com",
  },

  // Build output
  build: {
    outputDir: "./dist",
    publicDir: "./public",
    staticDir: "./static",
    templatesDir: "./templates",
  },

  // Performance & SEO
  seo: {
    postsPerPage: 10,
    enableSitemap: true,
    enableRobotsTxt: true,
    minifyHtml: true,
  },

  // Cache settings
  cache: {
    ttl: 3600, // 1 hour in seconds
    enableCache: true,
  },
};
