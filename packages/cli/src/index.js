#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runInit } from "./commands/init.js";
import { runDoctor } from "./commands/doctor.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../package.json"), "utf8"));

function printHelp() {
  console.log(`
dotvibing v${pkg.version} — Structured Vibe Coding CLI

Usage:
  dotvibing init [options]     Scaffold .claude/ context files, rules, and optional dot* skills
  dotvibing doctor             Validate .claude/ structure, JSON settings, and skills

Options (init):
  --preset <name>              minimal | standard | full
  --with-skills                Include 6 local skills (/dotinit, /dotplan, /dotbuild, /dotreview, /dotsync, /dotfix)
  --force                      Overwrite existing files
  -y, --yes                    Skip interactive prompts (defaults to standard preset)
  --cwd <path>                 Target project directory (default: current directory)
  -v, --version                Print version
  -h, --help                   Show this help message
`);
}

function parseArgs(argv) {
  const args = argv.slice(2);
  const command = args[0] && !args[0].startsWith("-") ? args[0] : null;
  const options = {
    preset: null,
    withSkills: false,
    force: false,
    yes: false,
    cwd: process.cwd(),
    help: false,
    version: false,
  };

  for (let i = command ? 1 : 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === "-h" || arg === "--help") options.help = true;
    else if (arg === "-v" || arg === "--version") options.version = true;
    else if (arg === "--with-skills") options.withSkills = true;
    else if (arg === "--force") options.force = true;
    else if (arg === "-y" || arg === "--yes") options.yes = true;
    else if (arg === "--preset") {
      const val = args[i + 1];
      if (!val || val.startsWith("-")) throw new Error("Missing value for --preset (expected: minimal | standard | full)");
      options.preset = val;
      i += 1;
    } else if (arg.startsWith("--preset=")) {
      const val = arg.slice("--preset=".length);
      if (!val) throw new Error("Missing value for --preset (expected: minimal | standard | full)");
      options.preset = val;
    } else if (arg === "--cwd") {
      const val = args[i + 1];
      if (!val || val.startsWith("-")) throw new Error("Missing value for --cwd");
      options.cwd = val;
      i += 1;
    } else if (arg.startsWith("--cwd=")) {
      const val = arg.slice("--cwd=".length);
      if (!val) throw new Error("Missing value for --cwd");
      options.cwd = val;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return { command, options };
}

async function main() {
  const { command, options } = parseArgs(process.argv);

  if (options.version) {
    console.log(pkg.version);
    return;
  }
  if (options.help || !command) {
    printHelp();
    return;
  }

  if (command === "init") {
    await runInit(options);
    return;
  }
  if (command === "doctor") {
    runDoctor(options);
    return;
  }

  throw new Error(`Unknown command "${command}". Run \`dotvibing --help\` for usage.`);
}

main().catch((err) => {
  console.error(`[dotvibing] Error: ${err.message}`);
  process.exit(1);
});
