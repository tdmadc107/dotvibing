import fs from "node:fs";
import path from "node:path";

const CORE_FILES = [
  "CLAUDE.md",
  "CONTEXT.md",
  "ARCHITECTURE.md",
  "DESIGN.md",
  "DOCS.md",
  "settings.json",
];

export function runDoctor(options) {
  const targetRoot = path.resolve(options.cwd || process.cwd());
  const claudeDir = path.join(targetRoot, ".claude");

  let errors = 0;
  let warnings = 0;

  const pass = (msg) => console.log(`  [OK]   ${msg}`);
  const warn = (msg) => {
    warnings += 1;
    console.log(`  [WARN] ${msg}`);
  };
  const fail = (msg) => {
    errors += 1;
    console.log(`  [FAIL] ${msg}`);
  };

  console.log(`\n[dotvibing doctor] Checking ${targetRoot}\n`);

  if (!fs.existsSync(claudeDir)) {
    fail(".claude/ directory is missing. Run `npx dotvibing init`.");
    process.exitCode = 1;
    return;
  }
  pass(".claude/ directory exists");

  for (const file of CORE_FILES) {
    let filePath = path.join(claudeDir, file);
    let label = `.claude/${file}`;
    if (file === "CLAUDE.md" && !fs.existsSync(filePath) && fs.existsSync(path.join(targetRoot, file))) {
      filePath = path.join(targetRoot, file);
      label = file;
    }
    if (!fs.existsSync(filePath)) {
      fail(`Missing ${label}`);
      continue;
    }
    const content = fs.readFileSync(filePath, "utf8");
    if (file === "settings.json") {
      try {
        JSON.parse(content);
        pass(".claude/settings.json is valid JSON");
      } catch (err) {
        fail(`.claude/settings.json is invalid JSON: ${err.message}`);
      }
    } else if (file === "CLAUDE.md") {
      const lines = content.split(/\r?\n/).length;
      if (lines > 150) {
        warn(`${label} has ${lines} lines (recommended < 150 lines to save tokens)`);
      } else {
        pass(`${label} (${lines} lines)`);
      }
    } else {
      pass(`.claude/${file}`);
    }
  }

  // Check .gitignore
  const gitignorePath = path.join(targetRoot, ".gitignore");
  if (fs.existsSync(gitignorePath)) {
    const content = fs.readFileSync(gitignorePath, "utf8");
    for (const expected of [".claude/settings.local.json", ".claude/reviews/"]) {
      if (content.includes(expected)) {
        pass(`.gitignore excludes ${expected}`);
      } else {
        warn(`.gitignore does not exclude ${expected}`);
      }
    }
  } else {
    warn("No .gitignore file found at repository root");
  }

  // Check optional local skills
  const skillsDir = path.join(claudeDir, "skills");
  if (fs.existsSync(skillsDir)) {
    const skillFolders = fs
      .readdirSync(skillsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory());

    for (const dir of skillFolders) {
      const skillMd = path.join(skillsDir, dir.name, "SKILL.md");
      if (!fs.existsSync(skillMd)) {
        fail(`.claude/skills/${dir.name}/ is missing SKILL.md`);
        continue;
      }
      const raw = fs.readFileSync(skillMd, "utf8");
      if (!raw.startsWith("---")) {
        fail(`.claude/skills/${dir.name}/SKILL.md is missing YAML frontmatter`);
      } else {
        pass(`Skill /${dir.name} valid`);
      }
    }
  }

  console.log(`\nSummary: ${errors} error(s), ${warnings} warning(s).`);
  if (errors > 0) {
    process.exitCode = 1;
  }
}
