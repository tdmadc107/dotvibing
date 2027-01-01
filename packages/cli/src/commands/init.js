import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { fileURLToPath } from "node:url";
import { copyDirectory } from "../utils/copy-templates.js";
import { ensureGitignoreEntry } from "../utils/gitignore.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VALID_PRESETS = new Set(["minimal", "standard", "full"]);

function resolveAssetsDir() {
  const packagedAssets = path.resolve(__dirname, "../../assets");
  if (fs.existsSync(path.join(packagedAssets, "templates"))) {
    return packagedAssets;
  }
  // Fallback when running directly inside the monorepo before `npm run sync`
  const monorepoRoot = path.resolve(__dirname, "../../../..");
  if (fs.existsSync(path.join(monorepoRoot, "templates"))) {
    return {
      templates: path.join(monorepoRoot, "templates"),
      skills: path.join(monorepoRoot, "packages/claude-plugin/skills"),
      needsPrefix: true,
    };
  }
  throw new Error("Could not locate dotvibing template assets. Run `npm run sync` first.");
}

async function promptPreset() {
  if (!input.isTTY) {
    return "standard";
  }
  const rl = readline.createInterface({ input, output });
  try {
    console.log("\nChoose a dotvibing preset:");
    console.log("  1) minimal  — 5 core docs + settings.json");
    console.log("  2) standard — minimal + rules/, plans/, adr/, learnings/ (recommended with Claude Plugin)");
    console.log("  3) full     — standard + 6 local skills (/dotinit, /dotplan, /dotbuild, /dotreview, /dotsync, /dotfix)");
    const answer = (await rl.question("\nSelect preset [1-3, default 2]: ")).trim();
    if (answer === "1" || answer === "minimal") return "minimal";
    if (answer === "3" || answer === "full") return "full";
    return "standard";
  } finally {
    rl.close();
  }
}

function mergeStats(target, next) {
  target.created.push(...next.created);
  target.skipped.push(...next.skipped);
  target.overwritten.push(...next.overwritten);
}

export async function runInit(options) {
  const targetRoot = path.resolve(options.cwd || process.cwd());
  const claudeDir = path.join(targetRoot, ".claude");

  let preset = options.preset;
  if (preset && !VALID_PRESETS.has(preset)) {
    throw new Error(`Invalid preset "${preset}". Use one of: minimal, standard, full.`);
  }
  if (!preset) {
    preset = options.yes ? "standard" : await promptPreset();
  }

  const includeSkills = Boolean(options.withSkills || preset === "full");
  const assets = resolveAssetsDir();
  const templatesDir = typeof assets === "string" ? path.join(assets, "templates") : assets.templates;
  const skillsDir = typeof assets === "string" ? path.join(assets, "skills") : assets.skills;
  const needsPrefix = typeof assets !== "string" && assets.needsPrefix;

  const stats = { created: [], skipped: [], overwritten: [] };

  // Claude Code loads CLAUDE.md from the root or from .claude/. When only the root one exists, keep it as the single one.
  const keepRootClaudeMd =
    fs.existsSync(path.join(targetRoot, "CLAUDE.md")) && !fs.existsSync(path.join(claudeDir, "CLAUDE.md"));

  // 1. Core (all presets)
  mergeStats(
    stats,
    copyDirectory(path.join(templatesDir, "core"), claudeDir, {
      force: options.force,
      baseDir: targetRoot,
      exclude: keepRootClaudeMd ? ["CLAUDE.md"] : [],
    })
  );

  // 2. Rules + Workspace (standard & full)
  if (preset === "standard" || preset === "full") {
    mergeStats(
      stats,
      copyDirectory(path.join(templatesDir, "rules"), path.join(claudeDir, "rules"), {
        force: options.force,
        baseDir: targetRoot,
      })
    );
    mergeStats(
      stats,
      copyDirectory(path.join(templatesDir, "workspace"), claudeDir, {
        force: options.force,
        baseDir: targetRoot,
      })
    );
  }

  // 3. Skills (full or --with-skills)
  if (includeSkills) {
    if (!needsPrefix) {
      mergeStats(
        stats,
        copyDirectory(skillsDir, path.join(claudeDir, "skills"), {
          force: options.force,
          baseDir: targetRoot,
        })
      );
    } else {
      for (const entry of fs.readdirSync(skillsDir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const prefixed = `dot${entry.name}`;
        const destSkillDir = path.join(claudeDir, "skills", prefixed);
        mergeStats(
          stats,
          copyDirectory(path.join(skillsDir, entry.name), destSkillDir, {
            force: options.force,
            baseDir: targetRoot,
          })
        );
        const skillMd = path.join(destSkillDir, "SKILL.md");
        if (fs.existsSync(skillMd)) {
          const raw = fs.readFileSync(skillMd, "utf8");
          const rewritten = raw
            .replace(/^(---\r?\n)name:\s*[^\r\n]+/m, `$1name: ${prefixed}`)
            .replace(/\/dotvibing:([a-z0-9-]+)/g, "/dot$1");
          fs.writeFileSync(skillMd, rewritten, "utf8");
        }
      }
    }
  }

  const gitignoreResult = ensureGitignoreEntry(targetRoot);

  console.log(`\n[dotvibing] Initialized .claude/ (preset: ${preset}${includeSkills ? ", with local dot* skills" : ""})`);
  console.log(`  Created:     ${stats.created.length}`);
  if (stats.overwritten.length > 0) {
    console.log(`  Overwritten: ${stats.overwritten.length}`);
  }
  if (stats.skipped.length > 0) {
    console.log(`  Skipped:     ${stats.skipped.length} (use --force to overwrite)`);
  }
  console.log(`  .gitignore:  ${gitignoreResult.status}`);
  if (keepRootClaudeMd) {
    console.log("  CLAUDE.md:   using the existing one at the project root");
  }

  console.log("\nNext steps:");
  if (includeSkills) {
    console.log("  1. Open Claude Code and run /dotinit to populate your 5 core context files.");
    console.log("  2. Use /dotplan -> /dotbuild -> /dotreview -> /dotsync for daily work.");
  } else {
    const claudeMd = keepRootClaudeMd ? "CLAUDE.md" : ".claude/CLAUDE.md";
    console.log(`  1. Fill in ${claudeMd} and .claude/CONTEXT.md (or run /dotvibing:init with the Claude Plugin).`);
    console.log("  2. Run `npx dotvibing doctor` anytime to verify your setup.");
  }
}
