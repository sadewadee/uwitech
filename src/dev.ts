#!/usr/bin/env bun
/**
 * Development mode - Watches for changes and rebuilds
 * Usage: bun run src/dev.ts
 */

import { watch } from "fs";
import { spawn } from "bun";
import * as fs from "fs";
import * as path from "path";

console.log(`
╔═══════════════════════════════════════════════════╗
║  👀 Development Mode - File Watcher              ║
╠═══════════════════════════════════════════════════╣
║  Watching for changes in:                        ║
║  - src/ (TypeScript files)                       ║
║  - static/ (CSS, JS, assets)                     ║
║  - templates/ (HTML templates)                   ║
║                                                   ║
║  Press Ctrl+C to stop                            ║
╚═══════════════════════════════════════════════════╝
`);

let buildTimeout: NodeJS.Timeout | null = null;

function rebuild() {
  if (buildTimeout) {
    clearTimeout(buildTimeout);
  }

  buildTimeout = setTimeout(async () => {
    console.log("\n📝 Changes detected, rebuilding...");
    console.log("━".repeat(51));

    try {
      const proc = spawn(["bun", "run", "src/build.ts"]);
      await proc.exited;
      console.log("━".repeat(51));
      console.log("✅ Rebuild complete. Waiting for changes...\n");
    } catch (error) {
      console.error("❌ Build error:", error);
    }
  }, 500); // Debounce: wait 500ms after last change
}

// Watch src directory
const watchDirs = ["./src", "./static", "./templates"];

for (const dir of watchDirs) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  watch(dir, { recursive: true }, (eventType, filename) => {
    if (filename && !filename.startsWith(".")) {
      console.log(`[${new Date().toLocaleTimeString()}] ${eventType}: ${filename}`);
      rebuild();
    }
  });
}

console.log(`🔗 Watching ${watchDirs.join(", ")}\n`);

// Initial build
rebuild();

// Handle interruption
process.on("SIGINT", () => {
  console.log("\n\n👋 Development mode stopped");
  process.exit(0);
});
