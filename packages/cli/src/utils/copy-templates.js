import fs from "node:fs";
import path from "node:path";

/**
 * Recursively copies files from `srcDir` into `destDir`.
 * Existing files are preserved unless `force` is true.
 * Top-level files named in `exclude` are not copied.
 */
export function copyDirectory(srcDir, destDir, { force = false, baseDir = destDir, exclude = [] } = {}) {
  const result = { created: [], skipped: [], overwritten: [] };
  if (!fs.existsSync(srcDir)) {
    throw new Error(`Template source directory not found: ${srcDir}`);
  }

  fs.mkdirSync(destDir, { recursive: true });

  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (exclude.includes(entry.name)) continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);

    if (entry.isDirectory()) {
      const nested = copyDirectory(srcPath, destPath, { force, baseDir });
      result.created.push(...nested.created);
      result.skipped.push(...nested.skipped);
      result.overwritten.push(...nested.overwritten);
      continue;
    }

    const rel = path.relative(baseDir, destPath).split(path.sep).join("/");
    const exists = fs.existsSync(destPath);

    if (exists && !force) {
      result.skipped.push(rel);
      continue;
    }

    fs.copyFileSync(srcPath, destPath);
    if (exists) {
      result.overwritten.push(rel);
    } else {
      result.created.push(rel);
    }
  }

  return result;
}
