import { watch } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { PROJECT_ROOT, isMain, readManifest, reportError } from "./config.js";
import { EXCLUDED_DIRECTORIES } from "./verify-package.js";

const resources = new Set(["assets", "lang", "styles", "templates"]);

async function inspect(file) {
  try {
    const stat = await fs.lstat(file, { bigint: true });
    if (stat.isSymbolicLink()) throw new Error("Cannot watch through a link: " + file);
    return stat;
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

// Recheck the selected profile on every pass, including after a rebuild.
async function checkBuild(projectRoot, outRoot, id) {
  const parent = path.resolve(projectRoot, outRoot);
  const target = path.join(parent, id);
  const marker = path.join(parent, "." + id + ".build.json");
  const required = [path.join(projectRoot, "src"), path.join(projectRoot, "dist"), parent, target];
  for (const dir of new Set(required)) {
    if (!(await inspect(dir))?.isDirectory()) throw new Error("Build the selected profile before watching: " + dir);
  }
  if (!(await inspect(marker))?.isFile() || !(await inspect(path.join(target, "module.json")))?.isFile()) {
    throw new Error("Build the selected profile before watching: " + target);
  }
  const owner = JSON.parse(await fs.readFile(marker, "utf8"));
  const built = JSON.parse(await fs.readFile(path.join(target, "module.json"), "utf8"));
  if (
    built.id !== id ||
    owner.projectRoot !== projectRoot ||
    owner.directory !== target ||
    owner.id !== id ||
    readManifest(projectRoot).id !== id
  ) {
    throw new Error("Build ownership or module ID changed. Stop watching and rebuild the profile.");
  }
  return target;
}

// Record paths from src only. Files that only exist in the installation are never deletion candidates.
async function snapshot(src) {
  const files = new Map();
  async function visit(relative) {
    const file = path.join(src, relative);
    const stat = await inspect(file);
    if (!stat) return;
    if (stat.isDirectory()) {
      for (const name of await fs.readdir(file)) {
        if (name.startsWith(".") || EXCLUDED_DIRECTORIES.has(name)) continue;
        await visit(path.join(relative, name));
      }
    } else if (stat.isFile()) {
      files.set(relative, [stat.ino, stat.size, stat.mtimeNs, stat.ctimeNs].join(":"));
    } else throw new Error("Unsupported resource: " + file);
  }
  for (const dir of resources) await visit(dir);
  return files;
}

async function updateFile(src, target, relative, remove, isNew = false) {
  const parts = relative.split(path.sep);
  const name = parts.pop();
  let dir = target;
  for (const part of parts) {
    dir = path.join(dir, part);
    const stat = await inspect(dir);
    if (stat && !stat.isDirectory()) throw new Error("Expected a resource directory: " + dir);
    if (!stat && remove) return;
    if (!stat) await fs.mkdir(dir);
  }
  const file = path.join(dir, name);
  const stat = await inspect(file);
  if (stat && (!stat.isFile() || stat.nlink !== 1n)) throw new Error("Expected a regular resource file: " + file);
  if (remove) {
    if (stat) await fs.unlink(file);
  } else {
    await fs.copyFile(path.join(src, relative), file, isNew ? fs.constants.COPYFILE_EXCL : 0);
  }
}

/**
 * Watch static files in a built profile. Stop accepting events and drain pending writes on close.
 * @param {{projectRoot?: string, profile?: string, onChange?: () => void, onError?: (error: unknown) => void}} options
 * @returns {Promise<() => Promise<void>>}
 */
export async function watchContent({
  projectRoot = PROJECT_ROOT,
  profile = "compendium",
  onChange = () => {},
  onError = reportError,
} = {}) {
  if (!["compendium", "adventure"].includes(profile)) throw new Error("Choose compendium or adventure.");
  const outRoot = profile === "adventure" ? "dist/adventure" : "dist";
  const { id } = readManifest(projectRoot);
  const src = path.join(projectRoot, "src");
  await checkBuild(projectRoot, outRoot, id);
  const previous = await snapshot(src);
  let timer;
  let closed = false;
  let pending = Promise.resolve();

  async function sync() {
    if (closed) return;
    const target = await checkBuild(projectRoot, outRoot, id);
    const next = await snapshot(src);
    let changed = false;
    for (const file of previous.keys()) {
      if (next.has(file)) continue;
      await updateFile(src, target, file, true);
      previous.delete(file);
      changed = true;
    }
    for (const [file, version] of next) {
      if (previous.get(file) === version) continue;
      await updateFile(src, target, file, false, !previous.has(file));
      previous.set(file, version);
      changed = true;
    }
    if (changed) onChange();
  }

  const watcher = watch(src, { recursive: true }, (_event, file) => {
    if (closed || (file && !resources.has(file.split(path.sep)[0]))) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      pending = pending.then(sync).catch(onError);
    }, 50);
  });
  watcher.on("error", onError);
  return async () => {
    closed = true;
    clearTimeout(timer);
    watcher.close();
    await pending;
  };
}

async function main() {
  const { values } = parseArgs({ options: { profile: { type: "string", default: "compendium" } } });
  const close = await watchContent({
    profile: values.profile,
    onChange: () => console.log("Updated static resources."),
  });
  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.once(signal, () => {
      void close().catch(reportError);
    });
  }
  console.log("Watching " + values.profile + " resources. Reload Foundry after changes.");
}

if (isMain(import.meta.url)) await main().catch(reportError);
