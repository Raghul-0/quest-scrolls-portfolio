#!/usr/bin/env node

/**
 * Custom build script for Vercel deployment.
 * Builds TanStack Start and outputs to Vercel Build Output API v3 format.
 */

import { execSync } from "node:child_process";
import { cpSync, mkdirSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const OUTPUT = join(ROOT, ".vercel", "output");

// Step 1: Build with Vite
console.log("Building with Vite...");
execSync("npx vite build", { stdio: "inherit", cwd: ROOT });

// Step 2: Clean and create output directory
if (existsSync(OUTPUT)) {
  execSync(`rm -rf ${OUTPUT}`);
}

const staticDir = join(OUTPUT, "static");
const fnDir = join(OUTPUT, "functions", "render.func");

mkdirSync(staticDir, { recursive: true });
mkdirSync(fnDir, { recursive: true });

// Step 3: Copy static assets
console.log("Copying static assets...");
cpSync(join(ROOT, "dist", "client"), staticDir, { recursive: true });

// Step 4: Copy server files
console.log("Copying server files...");
cpSync(join(ROOT, "dist", "server"), fnDir, { recursive: true });

// Step 5: Create function config for Edge runtime
writeFileSync(
  join(fnDir, ".vc-config.json"),
  JSON.stringify(
    {
      runtime: "edge",
      entrypoint: "server.js",
    },
    null,
    2
  )
);

// Step 6: Create Vercel output config
writeFileSync(
  join(OUTPUT, "config.json"),
  JSON.stringify(
    {
      version: 3,
      routes: [
        {
          src: "/assets/(.*)",
          dest: "/assets/$1",
        },
        {
          handle: "filesystem",
        },
        {
          src: "/(.*)",
          dest: "/render",
        },
      ],
    },
    null,
    2
  )
);

console.log("Vercel build output ready at .vercel/output/");
