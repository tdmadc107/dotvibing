#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const templatesSrc = path.join(rootDir, "templates");
const skillsSrc = path.join(rootDir, "packages", "claude-plugin", "skills");
// CLI-only versions of plugin skills (e.g. init also fills CLAUDE.md, which the plugin must not mention)
const skillOverridesSrc = path.join(rootDir, "packages", "cli", "skill-overrides");
const assetsDest = path.join(rootDir, "packages", "cli", "assets");

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function rewriteSkillFrontmatter(content, skillName, prefixedName) {
  // Update YAML frontmatter `name: <skill>` -> `name: dot<skill>`
  let updated = content.replace(
    /^(---\r?\n[\s\S]*?\r?\n)name:\s*[^\r\n]+/m,
    `$1name: ${prefixedName}`
  );
  // Also handle `name:` as the very first line after `---`
  if (updated === content) {
    updated = content.replace(
      /^(---\r?\n)name:\s*[^\r\n]+/m,
      `$1name: ${prefixedName}`
    );
  }
  // Replace any plugin-namespaced skill references inside skill prose
  updated = updated.replace(/\/dotvibing:([a-z0-9-]+)/g, "/dot$1");
  return updated;
}

// 1. Reset assets directory
fs.rmSync(assetsDest, { recursive: true, force: true });
fs.mkdirSync(assetsDest, { recursive: true });

// 2. Copy shared templates and sync root README.md to packages/cli/README.md
copyDir(templatesSrc, path.join(assetsDest, "templates"));
fs.copyFileSync(path.join(rootDir, "README.md"), path.join(rootDir, "packages", "cli", "README.md"));

// 3. Copy plugin skills as `dot<skill>` for local CLI installs
const cliSkillsDest = path.join(assetsDest, "skills");
fs.mkdirSync(cliSkillsDest, { recursive: true });

const syncedSkills = [];
for (const entry of fs.readdirSync(skillsSrc, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const skillName = entry.name;
  const prefixedName = `dot${skillName}`;
  const srcSkillDir = path.join(skillsSrc, skillName);
  const destSkillDir = path.join(cliSkillsDest, prefixedName);

  copyDir(srcSkillDir, destSkillDir);
  const overrideDir = path.join(skillOverridesSrc, skillName);
  if (fs.existsSync(overrideDir)) copyDir(overrideDir, destSkillDir);

  const skillFile = path.join(destSkillDir, "SKILL.md");
  if (fs.existsSync(skillFile)) {
    const raw = fs.readFileSync(skillFile, "utf8");
    const rewritten = rewriteSkillFrontmatter(raw, skillName, prefixedName);
    fs.writeFileSync(skillFile, rewritten, "utf8");
  }
  syncedSkills.push(`${skillName} -> ${prefixedName}`);
}

console.log(`[dotvibing] Synced templates and ${syncedSkills.length} skills into packages/cli/assets/:`);
for (const item of syncedSkills) {
  console.log(`  - ${item}`);
}
