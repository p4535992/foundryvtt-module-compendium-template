import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";
import { PROJECT_ROOT, isMain, readManifest, reportError } from "./config.js";
import { cleanModuleDirectory } from "./clean.js";
import { getPackJobs, runPacks } from "./packs.js";
import { linkModule } from "./link.js";
import { encodeZip } from "./zip.js";

/** @import { Manifest } from "./types.js" */

/**
 * Load the base compendium manifest or merge in the Adventure profile's modules, relationships, and packs.
 * @param {"compendium" | "adventure"} profile - Content profile to build.
 * @param {string} [projectRoot] - Project containing the source manifest and the Adventure profile.
 * @returns {Promise<Manifest>} Manifest used to build the selected profile.
 */
export async function getProfile(profile, projectRoot = PROJECT_ROOT) {
  const base = readManifest(projectRoot);
  if (profile === "compendium") return base;
  if (profile !== "adventure") throw new Error("Choose compendium or adventure.");
  const extra = JSON.parse(await fs.readFile(path.join(projectRoot, "profiles/adventure.json"), "utf8"));
  return {
    ...base,
    ...extra,
    esmodules: [...(base.esmodules ?? []), ...(extra.esmodules ?? [])],
    relationships: { ...base.relationships, ...extra.relationships },
    packs: [...base.packs, ...(extra.packs ?? [])],
  };
}

/** Refresh resources and compile missing packs. Existing development databases may contain world edits. */
export async function buildContent({ projectRoot = PROJECT_ROOT, outRoot, manifest }) {
  const options = { projectRoot, outRoot, manifest };
  const jobs = getPackJobs(options);
  const target = await cleanModuleDirectory(options);
  for (const job of jobs) {
    try {
      await fs.access(path.join(job.destination, "CURRENT"));
      console.log("Preserving existing pack: " + job.name);
      continue;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    await runPacks({ ...options, pack: job.name });
  }
  const src = path.join(projectRoot, "src");
  for (const entry of await fs.readdir(src, { withFileTypes: true })) {
    if (entry.name === "module.json" || entry.name === "packs") continue;
    if (entry.name === "scene-packer.js" && !manifest.esmodules?.includes(entry.name)) continue;
    await fs.cp(path.join(src, entry.name), path.join(target, entry.name), {
      recursive: true,
      filter: (source) => path.basename(source) !== ".gitkeep",
    });
  }
  for (const resource of ["LICENSE", "README.md", "CHANGELOG.md", "wiki"]) {
    await fs.cp(path.join(projectRoot, resource), path.join(target, resource), { recursive: true });
  }
  await fs.writeFile(path.join(target, "module.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log("Built " + target);
  return target;
}

/** Collect portable release paths. LevelDB's numbered write-ahead logs belong in the archive. */
async function collectFiles(directory, prefix, files) {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    const key = prefix + "/" + entry.name;
    if (entry.isDirectory()) await collectFiles(file, key, files);
    else if (!entry.isFile()) throw new Error("Unexpected non-file in release: " + key);
    else if (!/\/packs\/[^/]+\/(?:LOCK|LOG(?:\.old)?)$/.test(key)) files.set(key, await fs.readFile(file));
  }
}

/** Build releases from editable source in isolation from the locally installed module. */
export async function releaseContent({ projectRoot = PROJECT_ROOT, profile, manifest }) {
  const pkg = JSON.parse(await fs.readFile(path.join(projectRoot, "package.json"), "utf8"));
  if (pkg.version !== manifest.version || !/^\d+\.\d+\.\d+$/.test(manifest.version))
    throw new Error("Use a matching stable X.Y.Z version in package.json and src/module.json.");
  if (!/^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(manifest.url))
    throw new Error("Set url to the project's GitHub repository before packaging.");
  const source = {
    ...manifest,
    manifest: manifest.url + "/releases/latest/download/module.json",
    download: manifest.url + "/releases/download/" + manifest.version + "/module.zip",
  };
  const scratch = await fs.mkdtemp(path.join(os.tmpdir(), "foundry-content-"));
  const parent = path.join(projectRoot, "artifacts", profile);
  await fs.mkdir(parent, { recursive: true });
  const staging = await fs.mkdtemp(path.join(parent, ".prepare-"));
  const result = path.join(parent, manifest.version);
  try {
    const target = await buildContent({ projectRoot, outRoot: scratch, manifest: source });
    const files = new Map();
    await collectFiles(target, manifest.id, files);
    await fs.writeFile(path.join(staging, "module.zip"), encodeZip(files));
    await fs.copyFile(path.join(target, "module.json"), path.join(staging, "module.json"));
    await fs.rename(staging, result);
    console.log("Release assets: " + result);
    return result;
  } finally {
    await fs.rm(staging, { recursive: true, force: true });
    await fs.rm(scratch, { recursive: true, force: true });
  }
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { profile: { type: "string", default: "compendium" }, pack: { type: "string" }, force: { type: "boolean" } },
  });
  const [action] = positionals;
  if (positionals.length !== 1) throw new Error("Choose build, pack, unpack, link or release.");
  const profile = values.profile;
  const manifest = await getProfile(profile);
  const outRoot = profile === "compendium" ? "dist" : "dist/adventure";
  const options = { outRoot, manifest, pack: values.pack, force: values.force };
  if ((values.pack || values.force) && !["pack", "unpack"].includes(action))
    throw new Error("--pack and --force apply only to pack or unpack.");
  switch (action) {
    case "build": return buildContent(options);
    case "pack":
    case "unpack": return runPacks({ ...options, action });
    case "link": return console.log((await linkModule({ outRoot })).linkPath);
    case "release": return releaseContent({ profile, manifest });
    default: throw new Error("Unknown command: " + action);
  }
}

if (isMain(import.meta.url)) await main().catch(reportError);
