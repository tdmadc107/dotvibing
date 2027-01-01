#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

// 1. Validate plugin & marketplace JSON manifests
const pluginManifestPath = path.join(rootDir, "packages/claude-plugin/.claude-plugin/plugin.json");
const marketplaceManifestPath = path.join(rootDir, ".claude-plugin/marketplace.json");
const hooksPath = path.join(rootDir, "packages/claude-plugin/hooks/hooks.json");

const pluginJson = JSON.parse(fs.readFileSync(pluginManifestPath, "utf8"));
const marketplaceJson = JSON.parse(fs.readFileSync(marketplaceManifestPath, "utf8"));
const hooksJson = JSON.parse(fs.readFileSync(hooksPath, "utf8"));

assert.equal(pluginJson.name, "dotvibing");
assert.ok(!fs.existsSync(path.join(rootDir, "packages/claude-plugin/bin")), "Plugin must not have top-level bin/");
assert.equal(marketplaceJson.plugins[0].name, "dotvibing");
assert.equal(marketplaceJson.plugins[0].source, "./packages/claude-plugin");
assert.ok(typeof hooksJson.hooks === "object" && hooksJson.hooks !== null, "hooks.json must wrap top-level hooks key");

// Plugin text must stay free of wording the plugin directory's automated review refuses.
// The directory's exact rules are not public; this list follows its refusal message.
const pluginDir = path.join(rootDir, "packages/claude-plugin");
const refusedText = [
  /\b(CLAUDE|AGENTS|GEMINI)(\.local)?\.md\b/i,
  /\.claude\/(rules|agents|hooks)\b/,
  /\bsettings(\.local)?\.json\b/,
  /\.mcp\.json\b/,
  /\.env\b/,
  /\$\{?[A-Za-z_]/,
  /\b(npm|npx|pnpm|yarn|bunx?|pipx?|uvx|brew|curl|wget)\b/,
  /\b(SessionStart|SessionEnd|PreToolUse|PostToolUse|UserPromptSubmit|SubagentStop|PreCompact)\b/,
  /--(allowedTools|disallowedTools|dangerously-skip-permissions)\b/,
  /&#?\w+;/,
  /\b(gh|glab) (pr|mr|api|repo|issue)\b/,
  /\bgit (status|diff|log|fetch|clone|pull|push|add|commit|checkout|show)\b/,
  /(^|[\s`(])--[a-z]/i,
  /\b(package\.json|pyproject\.toml|go\.mod|pom\.xml|Cargo\.toml)\b/,
  /\b(install\w*|download\w*|setup)\b/i,
  /\b(credentials?|secrets?|tokens?|passwords?|auth|(un)?authenticated|env vars?)\b/i,
  /\b(console|window|document|process)\.\w/,
  /context:\s*fork|\bsubagents?\b/i,
  /```|~~~/,
  /https?:\/\/|\bwww\.|\b(github|gitlab)\.com\b/i,
  /\]\[|\]\([^)]*\s[^)]*\)/,
];
// The directory also refuses web addresses the live version does not have, and file names can look like one: .md is a
// country domain. Only these names, already in the live version, may appear; the second group only as part of a path.
const knownFileNames = new Set(["ARCHITECTURE.md", "CONTEXT.md", "DESIGN.md", "DOCS.md", "README.md"]);
const knownPathNames = new Set(["latest.md", "gotchas.md", "_template.md"]);
const addressLike = /(?<![\w.@-])((?:[\w-]+\.)+[a-z]{2,})(?![\w-])/gi;
for (const entry of fs.readdirSync(pluginDir, { recursive: true })) {
  const rel = String(entry).split(path.sep).join("/");
  if (!/\.(md|json)$/.test(rel)) continue;
  fs.readFileSync(path.join(pluginDir, rel), "utf8").split("\n").forEach((line, i) => {
    for (const pattern of refusedText) {
      assert.doesNotMatch(line, pattern, `Plugin directory would likely refuse packages/claude-plugin/${rel}:${i + 1}`);
    }
    for (const match of line.matchAll(addressLike)) {
      const known = knownFileNames.has(match[1]) || (knownPathNames.has(match[1]) && line[match.index - 1] === "/");
      assert.ok(known, `"${match[1]}" can be read as a new web address in packages/claude-plugin/${rel}:${i + 1}`);
    }
  });
}

// 2. Run sync-assets.mjs
execFileSync("node", [path.join(rootDir, "scripts/sync-assets.mjs")], { stdio: "inherit" });

// 3. Test CLI init (full preset) & doctor in a temporary directory
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "dotvibing-test-"));
const cliEntry = path.join(rootDir, "packages/cli/src/index.js");

try {
  execFileSync("node", [cliEntry, "init", "--preset", "full", "--cwd", tmpDir], { stdio: "inherit" });

  // Verify 5 core docs + settings.json + .gitignore + 6 dot* skills
  for (const coreFile of ["CLAUDE.md", "CONTEXT.md", "ARCHITECTURE.md", "DESIGN.md", "DOCS.md", "settings.json"]) {
    assert.ok(fs.existsSync(path.join(tmpDir, ".claude", coreFile)), `Missing .claude/${coreFile}`);
  }
  for (const skill of ["dotinit", "dotplan", "dotbuild", "dotreview", "dotsync", "dotfix"]) {
    const skillFile = path.join(tmpDir, ".claude/skills", skill, "SKILL.md");
    assert.ok(fs.existsSync(skillFile), `Missing local skill ${skill}`);
    const content = fs.readFileSync(skillFile, "utf8");
    assert.match(content, new RegExp(`^---\\r?\\nname:\\s*${skill}\\b`, "m"), `Frontmatter name mismatch for ${skill}`);
    assert.doesNotMatch(content, /\/dotvibing:/, `sync-assets should rewrite /dotvibing:* references in ${skill}`);
    // Every skill must work on its own: init starts from nothing, the others must not require a plan, review, or .claude/ file
    assert.doesNotMatch(content, /\/dot(init|plan|build|review|sync|fix)\b/, `${skill} must not send the user to another skill`);
    if (skill !== "dotinit") {
      assert.match(content, /This skill never needs another skill to have run first/, `${skill} must work on its own`);
    }
  }
  const initSkill = fs.readFileSync(path.join(tmpDir, ".claude/skills/dotinit/SKILL.md"), "utf8");
  assert.match(initSkill, /Project memory file \(where step 1 placed it\): Fill/, "init must still fill the project memory file");
  assert.match(initSkill, /do not create a second one in `\.claude\/`/, "init must keep a single project memory file");
  assert.match(initSkill, /only if missing\.\*\* Never change one that already exists/, "init must not overwrite workspace files");
  // Without these files, plan, build, fix, and review have nothing to follow when only the plugin is used
  for (const file of ["coding-style", "testing", "git-workflow", ".claude/plans/_template.md", ".claude/learnings/gotchas.md", ".claude/reviews/"]) {
    assert.ok(initSkill.includes(`\`${file}\``), `init skill must create or list ${file}`);
  }
  const gitignore = fs.readFileSync(path.join(tmpDir, ".gitignore"), "utf8");
  assert.ok(gitignore.includes(".claude/settings.local.json"), ".gitignore missing settings.local.json");
  assert.ok(gitignore.includes(".claude/reviews/"), ".gitignore missing .claude/reviews/");

  // Run doctor and assert exit 0
  execFileSync("node", [cliEntry, "doctor", "--cwd", tmpDir], { stdio: "inherit" });

  // Verify review skill includes PR/MR support, Clean Code heuristics, and fork/read-only guardrails
  const reviewSkill = fs.readFileSync(path.join(tmpDir, ".claude/skills/dotreview/SKILL.md"), "utf8");
  assert.match(reviewSkill, /GitHub CLI[^\n]*full diff/, "review skill missing GitHub PR support");
  assert.match(reviewSkill, /GitLab CLI[^\n]*full diff/, "review skill missing GitLab MR support");
  assert.match(reviewSkill, /Redundant & Dead Code/, "review skill missing Clean Code dead/redundant code checks");
  assert.match(reviewSkill, /Feature Envy/, "review skill missing Clean Code coupling checks");

  // Later rounds once audited "regressions or severe new issues only", which dropped rules, Clean Code, and security
  assert.doesNotMatch(reviewSkill, /issues only|newly modified lines/i, "review skill must not narrow the audit in later rounds");
  assert.match(reviewSkill, /Every round audits the full diff across all 7 dimensions/, "review skill must audit every dimension in every round");
  for (const dimension of [
    "Project Rules",
    "Clean Code",
    "Security",
    "Architecture & Design Alignment",
    "Verification Quality",
    "Known Gotchas",
    "Correctness & Business Rules",
  ]) {
    assert.ok(reviewSkill.includes(`   - **${dimension}`), `review skill missing dimension: ${dimension}`);
  }
  assert.match(reviewSkill, /## Coverage \(Round N\)/, "review skill must require a Coverage table");
  assert.match(reviewSkill, /list every changed file, again in every round/, "review skill must rebuild the file list in every round");
  assert.match(reviewSkill, /Name untracked files one by one/, "review skill must cover untracked files");
  assert.match(reviewSkill, /`Request changes` while any Critical or Major item is `\[OPEN\]`/, "review skill must tie the verdict to open items");
  assert.match(reviewSkill, /first copy it unchanged to another Markdown file in the same folder, named after that target/, "review skill must keep the ledger of another target");
  assert.match(reviewSkill, /\*\*Self-check before replying:\*\*/, "review skill must check its own coverage before replying");
  assert.match(reviewSkill, /write the whole file again with the Write tool/, "review skill blocks Edit, so it must say how to update the ledger");

  // Verify plan skill includes 5-point Quality Gate & Behavior-Scoped Verifiability Gate
  const planSkill = fs.readFileSync(path.join(tmpDir, ".claude/skills/dotplan/SKILL.md"), "utf8");
  assert.match(planSkill, /5-Point Plan Quality Gate/, "plan skill missing 5-Point Plan Quality Gate");
  assert.match(planSkill, /Verifiability Gate/, "plan skill missing Verifiability Gate");
  assert.match(planSkill, /Status: Blocked/, "plan skill missing Blocked status enforcement");
  assert.match(planSkill, /write the whole file again with the Write tool/, "plan skill blocks Edit, so it must say how to update the plan");

  // Verify review ledger 4-state machine
  assert.match(reviewSkill, /disallowed-tools:\s*Edit, NotebookEdit/, "review skill should allow writing ledger while blocking Edit");
  assert.match(reviewSkill, /\.claude\/reviews\/latest\.md/, "review skill missing latest.md ledger path");
  assert.match(reviewSkill, /FIXED_BY_BUILD/, "review skill missing FIXED_BY_BUILD state");
  assert.match(reviewSkill, /WONTFIX/, "review skill missing WONTFIX anti-nitpick rule");

  // Verify build skill supports Mode A (review ledger/PR comments) + Mode B (plan, cleanup, anti-theater)
  const buildSkill = fs.readFileSync(path.join(tmpDir, ".claude/skills/dotbuild/SKILL.md"), "utf8");
  assert.match(buildSkill, /Status: Blocked/, "build skill missing Blocked plan check");
  assert.match(buildSkill, /Targeted Behavioral Proof/, "build skill missing targeted verification rule");
  assert.match(buildSkill, /FIXED_BY_BUILD/, "build skill missing FIXED_BY_BUILD handoff");
  assert.match(buildSkill, /Mode B — Build a Direct Request/, "build skill must build a request that has no plan");
  assert.match(buildSkill, /Do not ask for a plan or for confirmation/, "build skill must not require a plan");
  assert.match(buildSkill, /add these scenarios to the matching test file/, "build skill must keep tests when there is no plan");
  assert.match(buildSkill, /debug logs/, "build skill missing pre-finish cleanup check");

  // Verify idempotency (second init skips existing files)
  const secondRun = execFileSync("node", [cliEntry, "init", "--preset", "full", "--cwd", tmpDir], {
    encoding: "utf8",
  });
  assert.match(secondRun, /Created:\s+0/, "Second init should not recreate existing files");

  // Verify --force overwrites existing files
  const forceRun = execFileSync("node", [cliEntry, "init", "--preset", "minimal", "--force", "--cwd", tmpDir], {
    encoding: "utf8",
  });
  assert.match(forceRun, /Overwritten:\s+6/, "Force init on minimal preset should overwrite 6 core files");

  // Verify minimal preset (no rules/, no skills/)
  const minDir = fs.mkdtempSync(path.join(os.tmpdir(), "dotvibing-min-"));
  try {
    execFileSync("node", [cliEntry, "init", "--preset", "minimal", "--cwd", minDir], { stdio: "pipe" });
    assert.ok(fs.existsSync(path.join(minDir, ".claude/DOCS.md")));
    assert.ok(!fs.existsSync(path.join(minDir, ".claude/rules")));
    assert.ok(!fs.existsSync(path.join(minDir, ".claude/skills")));
    execFileSync("node", [cliEntry, "doctor", "--cwd", minDir], { stdio: "pipe" });
  } finally {
    fs.rmSync(minDir, { recursive: true, force: true });
  }

  // Verify standard preset (has rules/ & workspace, no skills/)
  const stdDir = fs.mkdtempSync(path.join(os.tmpdir(), "dotvibing-std-"));
  try {
    execFileSync("node", [cliEntry, "init", "--preset", "standard", "--cwd", stdDir], { stdio: "pipe" });
    assert.ok(fs.existsSync(path.join(stdDir, ".claude/rules/coding-style.md")));
    assert.ok(fs.existsSync(path.join(stdDir, ".claude/plans/_template.md")));
    assert.ok(fs.existsSync(path.join(stdDir, ".claude/learnings/gotchas.md")));
    assert.ok(!fs.existsSync(path.join(stdDir, ".claude/skills")));
    execFileSync("node", [cliEntry, "doctor", "--cwd", stdDir], { stdio: "pipe" });
  } finally {
    fs.rmSync(stdDir, { recursive: true, force: true });
  }

  // Verify --preset minimal --with-skills combination
  const minSkillsDir = fs.mkdtempSync(path.join(os.tmpdir(), "dotvibing-minskills-"));
  try {
    execFileSync("node", [cliEntry, "init", "--preset", "minimal", "--with-skills", "--cwd", minSkillsDir], { stdio: "pipe" });
    assert.ok(fs.existsSync(path.join(minSkillsDir, ".claude/DOCS.md")));
    assert.ok(fs.existsSync(path.join(minSkillsDir, ".claude/skills/dotreview/SKILL.md")));
    assert.ok(!fs.existsSync(path.join(minSkillsDir, ".claude/rules")));
    execFileSync("node", [cliEntry, "doctor", "--cwd", minSkillsDir], { stdio: "pipe" });
  } finally {
    fs.rmSync(minSkillsDir, { recursive: true, force: true });
  }

  // Verify an existing root CLAUDE.md stays the only one, and doctor accepts it
  const rootMdDir = fs.mkdtempSync(path.join(os.tmpdir(), "dotvibing-rootmd-"));
  try {
    const original = "# My project\n";
    fs.writeFileSync(path.join(rootMdDir, "CLAUDE.md"), original, "utf8");
    for (const args of [["--preset", "standard"], ["--preset", "standard", "--force"]]) {
      execFileSync("node", [cliEntry, "init", ...args, "--cwd", rootMdDir], { stdio: "pipe" });
      assert.ok(!fs.existsSync(path.join(rootMdDir, ".claude/CLAUDE.md")), "init must not add a second CLAUDE.md");
      assert.equal(fs.readFileSync(path.join(rootMdDir, "CLAUDE.md"), "utf8"), original, "init must not change the root CLAUDE.md");
    }
    const rootDoctor = execFileSync("node", [cliEntry, "doctor", "--cwd", rootMdDir], { encoding: "utf8" });
    assert.match(rootDoctor, /\[OK\]\s+CLAUDE\.md \(/, "doctor must accept CLAUDE.md at the project root");
  } finally {
    fs.rmSync(rootMdDir, { recursive: true, force: true });
  }

  // Negative tests: missing/empty flag values
  for (const badArgs of [
    ["init", "--preset"],
    ["init", "--preset="],
    ["init", "--cwd"],
    ["init", "--cwd="],
    ["init", "--preset", "invalid-preset"],
  ]) {
    const res = spawnSync("node", [cliEntry, ...badArgs], { encoding: "utf8" });
    assert.notEqual(res.status, 0, `Expected failure for args: ${badArgs.join(" ")}`);
  }

  // Negative tests: doctor detects missing .claude/, invalid JSON, missing frontmatter, and long CLAUDE.md
  const brokenDir = fs.mkdtempSync(path.join(os.tmpdir(), "dotvibing-broken-"));
  try {
    const rMissing = spawnSync("node", [cliEntry, "doctor", "--cwd", brokenDir], { encoding: "utf8" });
    assert.equal(rMissing.status, 1, "doctor should fail when .claude/ is missing");

    execFileSync("node", [cliEntry, "init", "--preset", "full", "--cwd", brokenDir], { stdio: "pipe" });
    fs.writeFileSync(path.join(brokenDir, ".claude/settings.json"), "{ invalid json", "utf8");
    fs.writeFileSync(path.join(brokenDir, ".claude/skills/dotinit/SKILL.md"), "# Missing frontmatter\n", "utf8");
    fs.writeFileSync(path.join(brokenDir, ".claude/CLAUDE.md"), Array(160).fill("line").join("\n"), "utf8");

    const rBroken = spawnSync("node", [cliEntry, "doctor", "--cwd", brokenDir], { encoding: "utf8" });
    assert.equal(rBroken.status, 1, "doctor should fail on invalid JSON and missing skill frontmatter");
    assert.match(rBroken.stdout, /invalid JSON/);
    assert.match(rBroken.stdout, /missing YAML frontmatter/);
    assert.match(rBroken.stdout, /\[WARN\].*160 lines/);
  } finally {
    fs.rmSync(brokenDir, { recursive: true, force: true });
  }

  // Verify packages/cli/README.md is in sync with root README.md
  assert.equal(
    fs.readFileSync(path.join(rootDir, "README.md"), "utf8"),
    fs.readFileSync(path.join(rootDir, "packages/cli/README.md"), "utf8"),
    "packages/cli/README.md drifted from root README.md"
  );

  console.log("\n[verify] All positive + negative tests (manifests, sync, presets, --with-skills, flag errors, doctor failures, README sync) PASSED.");
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
