#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const nextVersion = process.argv[2];
if (!nextVersion || !/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(nextVersion)) {
  console.error("Usage: npm run version:bump -- <semver>  (example: npm run version:bump -- 0.1.1)");
  process.exit(1);
}

const targets = [
  "package.json",
  "packages/cli/package.json",
  "packages/claude-plugin/.claude-plugin/plugin.json",
];

for (const rel of targets) {
  const filePath = path.join(rootDir, rel);
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const prev = data.version;
  data.version = nextVersion;
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
  console.log(`[version:bump] ${rel}: ${prev} -> ${nextVersion}`);
}

console.log(`\nNext steps (pushing to main will auto-test, publish to npm via OIDC, and create tag v${nextVersion}):`);
console.log(`  git add package.json packages/cli/package.json packages/claude-plugin/.claude-plugin/plugin.json`);
console.log(`  git commit -m "chore(release): v${nextVersion}"`);
console.log(`  git push origin main`);
