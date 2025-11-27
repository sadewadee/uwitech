#!/usr/bin/env bun
/**
 * Development server - Serves the generated static site
 * Usage: bun run src/serve.ts
 */

import { serve } from "bun";
import * as path from "path";
import * as fs from "fs";

const PORT = parseInt(process.env.PORT || "3000", 10);
const DIST_DIR = "./dist";

// Ensure dist directory exists
if (!fs.existsSync(DIST_DIR)) {
  console.error(
    "❌ Distribution directory not found. Please run: bun run src/build.ts"
  );
  process.exit(1);
}

// MIME types
const mimeTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "application/javascript",
  ".json": "application/json",
  ".xml": "application/xml",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".eot": "application/vnd.ms-fontobject",
  ".txt": "text/plain",
};

function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  return mimeTypes[ext] || "application/octet-stream";
}

function resolvePath(urlPath: string): string {
  // Remove query string
  const cleanPath = urlPath.split("?")[0];
  let filePath = path.join(DIST_DIR, decodeURIComponent(cleanPath));

  // Security: prevent directory traversal
  const realPath = path.resolve(filePath);
  const realDist = path.resolve(DIST_DIR);
  if (!realPath.startsWith(realDist)) {
    return "";
  }

  // Try exact path first
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    return filePath;
  }

  // Try index.html for directories
  const indexPath = path.join(filePath, "index.html");
  if (fs.existsSync(indexPath)) {
    return indexPath;
  }

  // Try appending .html for pretty URLs
  const htmlPath = filePath + ".html";
  if (fs.existsSync(htmlPath)) {
    return htmlPath;
  }

  return "";
}

const server = serve({
  port: PORT,
  hostname: "localhost",
  fetch(request: Request) {
    const url = new URL(request.url);
    const filePath = resolvePath(url.pathname);

    if (!filePath) {
      return new Response("Not Found", {
        status: 404,
        headers: {
          "Content-Type": "text/plain",
        },
      });
    }

    try {
      const file = fs.readFileSync(filePath);
      const mimeType = getMimeType(filePath);

      const headers = new Headers({
        "Content-Type": mimeType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": filePath.endsWith(".html")
          ? "no-cache, no-store, must-revalidate"
          : "public, max-age=31536000",
      });

      // Add security headers
      if (filePath.endsWith(".html")) {
        headers.set(
          "Content-Security-Policy",
          "default-src 'self' https:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com;"
        );
      }

      return new Response(file, {
        status: 200,
        headers,
      });
    } catch (error) {
      console.error(`Error serving ${filePath}:`, error);
      return new Response("Internal Server Error", {
        status: 500,
        headers: {
          "Content-Type": "text/plain",
        },
      });
    }
  },
});

console.log(`
╔═══════════════════════════════════════════════════╗
║  🚀 Uwitech Blog Development Server              ║
╠═══════════════════════════════════════════════════╣
║  📍 Local:   http://localhost:${PORT}
║  🌐 Network: http://${server.hostname}:${PORT}
║  📁 Serving: ${path.resolve(DIST_DIR)}
║                                                   ║
║  Press Ctrl+C to stop                            ║
╚═══════════════════════════════════════════════════╝
`);

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("\n👋 Shutting down server...");
  process.exit(0);
});
