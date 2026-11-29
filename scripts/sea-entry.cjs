const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createRequire } = require("node:module");
const { spawnSync } = require("node:child_process");
const { getAsset, getRawAsset } = require("node:sea");

function extractRuntime(cache, runtime) {
  fs.mkdirSync(cache, { recursive: true, mode: 0o700 });
  const staging = fs.mkdtempSync(path.join(cache, ".extract-"));
  try {
    const archive = path.join(staging, "payload.tar.gz");
    fs.writeFileSync(archive, Buffer.from(getRawAsset("payload")));
    const tar = spawnSync("tar", ["-xzf", archive, "-C", staging], { stdio: "inherit" });
    if (tar.error) throw tar.error;
    if (tar.status !== 0) throw new Error("Could not extract Paseo runtime files");
    fs.unlinkSync(archive);
    fs.writeFileSync(path.join(staging, "import.cjs"), Buffer.from(getRawAsset("import")));
    try {
      fs.renameSync(staging, runtime);
    } catch (error) {
      if (!["EEXIST", "ENOTEMPTY"].includes(error.code) ||
          !fs.existsSync(path.join(runtime, "import.cjs"))) {
        throw error;
      }
    }
  } finally {
    fs.rmSync(staging, { recursive: true, force: true });
  }
}

function childEntrypoint(args, modules) {
  const [candidate, ...rest] = args;
  if (!candidate || !path.isAbsolute(candidate)) return null;
  const entry = path.normalize(candidate);
  if (!/\.(?:mjs|cjs|js)$/.test(entry)) return null;
  if (entry.startsWith(modules + path.sep)) return entry;

  const homeIndex = rest.indexOf("--paseo-home");
  const home = homeIndex === -1 ? undefined : rest[homeIndex + 1];
  if (home && path.isAbsolute(home) && path.basename(entry) === "terminal-worker.mjs" &&
      fs.existsSync(home) &&
      fs.realpathSync(path.dirname(path.dirname(entry))) === path.join(fs.realpathSync(home), "terminal-worker")) {
    return entry;
  }
  return null;
}

async function main() {
  const cache = path.resolve(process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache"), "paseo-sea");
  const runtimeDirectory = path.join(cache, getAsset("runtime-id", "utf8").trim());
  if (!fs.existsSync(path.join(runtimeDirectory, "import.cjs"))) {
    extractRuntime(cache, runtimeDirectory);
  }
  const runtime = fs.realpathSync(runtimeDirectory);
  const bridge = path.join(runtime, "import.cjs");

  const modules = path.join(runtime, "node_modules");
  const args = process.argv.slice(2);
  // Paseo uses process.execPath for the supervisor and its worker processes.
  const child = childEntrypoint(args, modules);
  const entry = child || path.join(modules, "@getpaseo", "cli", "dist", "index.js");
  process.env.PASEO_CLI ||= process.execPath;
  process.argv.splice(1, process.argv.length - 1, entry, ...(child ? args.slice(1) : args));
  await createRequire(__filename)(bridge)(entry);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
