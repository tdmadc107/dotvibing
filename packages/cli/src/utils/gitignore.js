import fs from "node:fs";
import path from "node:path";

const ENTRIES = [
  ".claude/settings.local.json",
  ".claude/reviews/",
];

/**
 * Ensures local-only `.claude/` entries are listed in the project's `.gitignore`.
 */
export function ensureGitignoreEntry(targetRoot) {
  const gitignorePath = path.join(targetRoot, ".gitignore");

  if (!fs.existsSync(gitignorePath)) {
    fs.writeFileSync(
      gitignorePath,
      `# Claude Code local overrides & ephemeral review ledgers\n${ENTRIES.join("\n")}\n`,
      "utf8"
    );
    return { status: "created", path: ".gitignore" };
  }

  const content = fs.readFileSync(gitignorePath, "utf8");
  const lines = content.split(/\r?\n/).map((line) => line.trim());
  const missing = ENTRIES.filter((entry) => !lines.includes(entry));
  if (missing.length === 0) {
    return { status: "unchanged", path: ".gitignore" };
  }

  const prefix = content.length > 0 && !content.endsWith("\n") ? "\n" : "";
  fs.appendFileSync(
    gitignorePath,
    `${prefix}\n# Claude Code local overrides & ephemeral review ledgers\n${missing.join("\n")}\n`,
    "utf8"
  );
  return { status: "updated", path: ".gitignore" };
}
