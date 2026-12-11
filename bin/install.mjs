#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..");

const PLUGIN_DIR_NAME = "virtual-tech-company";
const DEFAULT_TARGET = path.join(
  os.homedir(),
  ".gemini",
  "config",
  "plugins",
  PLUGIN_DIR_NAME
);

const PAYLOAD_ENTRIES = [
  "plugin.json",
  "model_routing.json",
  "design_skills_catalog.json",
  "README.md",
  "README.vi.md",
  "CHANGELOG.md",
  "LICENSE",
  "NOTICE",
  "THIRD_PARTY_NOTICES.md",
  ".gitattributes",
  "agents",
  "assets",
  "rules",
  "scripts",
  "skills",
];

function parseArgs(argv) {
  const opts = { uninstall: false, help: false, target: DEFAULT_TARGET };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--uninstall" || arg === "-u") {
      opts.uninstall = true;
    } else if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--target" && argv[i + 1]) {
      opts.target = path.resolve(argv[++i]);
    } else if (arg.startsWith("--target=")) {
      opts.target = path.resolve(arg.slice("--target=".length));
    }
  }
  return opts;
}

function printHelp() {
  console.log(`
Virtual Tech Company — Google Antigravity Plugin (by Bùi Quang Huy / @bqhkda)
Repo: https://github.com/bqhkda/virtual-tech-company

Usage:
  npx --yes github:bqhkda/virtual-tech-company [options]

Options:
  --target <dir>   Install into a custom directory (default: ~/.gemini/config/plugins/virtual-tech-company)
  --uninstall, -u  Remove the installed plugin directory
  --help, -h       Show this help message
`);
}

function readVersion() {
  try {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(repoRoot, "plugin.json"), "utf8")
    );
    return manifest.version || "unknown";
  } catch {
    return "unknown";
  }
}

function makeExecutableIfUnix(filePath) {
  if (process.platform === "win32") return;
  if (fs.existsSync(filePath)) {
    fs.chmodSync(filePath, 0o755);
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  const version = readVersion();

  if (opts.uninstall) {
    if (fs.existsSync(opts.target)) {
      fs.rmSync(opts.target, { recursive: true, force: true });
      console.log(`[OK] Removed Virtual Tech Company plugin from: ${opts.target}`);
    } else {
      console.log(`[INFO] Plugin directory not found: ${opts.target}`);
    }
    return;
  }

  console.log(`Installing Virtual Tech Company v${version} (by Bùi Quang Huy / @bqhkda)...`);
  console.log(`Target: ${opts.target}`);

  fs.mkdirSync(path.dirname(opts.target), { recursive: true });
  if (fs.existsSync(opts.target)) {
    fs.rmSync(opts.target, { recursive: true, force: true });
  }
  fs.mkdirSync(opts.target, { recursive: true });

  for (const entry of PAYLOAD_ENTRIES) {
    const srcPath = path.join(repoRoot, entry);
    if (!fs.existsSync(srcPath)) continue;
    const dstPath = path.join(opts.target, entry);
    fs.cpSync(srcPath, dstPath, { recursive: true });
  }

  makeExecutableIfUnix(
    path.join(opts.target, "skills", "company", "scripts", "init_company.sh")
  );
  makeExecutableIfUnix(
    path.join(opts.target, "skills", "company", "templates", "run_check.sh")
  );
  makeExecutableIfUnix(
    path.join(opts.target, "skills", "impeccable", "scripts", "impeccable")
  );

  console.log("");
  console.log(`[OK] Installed Virtual Tech Company v${version} successfully!`);
  console.log("Slash commands ready: /discuss, /discovery, /refine, /company, /quick");
  console.log("UI Design & UX Animation skills registered via design_skills_catalog.json");
  console.log("Source: https://github.com/bqhkda/virtual-tech-company");
  console.log("Tip: Open a new Antigravity chat or refresh Plugins to activate.");
}

main();
