#!/usr/bin/env bun
/**
 * Build script - Generates static site from WordPress data
 * Usage: bun run src/build.ts
 */

import { StaticGenerator } from "./generate";

async function main() {
  try {
    const startTime = Date.now();
    console.log("⚙️  Starting build process...\n");

    const generator = new StaticGenerator();
    await generator.generate();

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`\n🎉 Build completed in ${duration}s`);
    console.log("📂 Output ready in ./dist directory");
    console.log("\n💡 Next steps:");
    console.log("   1. Review the generated files in ./dist");
    console.log("   2. Deploy using: bun run src/serve.ts (for local testing)");
    console.log("   3. Deploy to production with your hosting provider");
  } catch (error) {
    console.error("❌ Build failed:", error);
    process.exit(1);
  }
}

main();
