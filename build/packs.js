/**
 * Compile and extract declared compendiums.
 * @module
 */

/** @import { PackOperation } from "./types.js" */

import fs from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { PROJECT_ROOT, getModuleDirectory, isMain, readManifest, reportError } from "./config.js";
import { prepareModuleDirectory } from "./clean.js";

/**
 * Resolve declared packs to source and output directories.
 * @param {{projectRoot?: string, outRoot?: string, manifest?: import("./types.js").Manifest, pack?: string}} [options]
 */
export function getPackJobs({ projectRoot = PROJECT_ROOT, outRoot = "dist", pack, manifest = readManifest(projectRoot) } = {}) {
  const seen = new Set();
  const seenPaths = new Set();
  const systems = manifest.relationships?.systems ?? [];
  const moduleSystem = systems.length === 1 ? systems[0].id : "generic";
  const jobs = (manifest.packs ?? []).map((pack) => {
    if (!/^[a-z0-9][a-z0-9_-]*$/.test(pack.name ?? "") || seen.has(pack.name)) {
      throw new Error(`Invalid or duplicate pack name: ${pack.name}`);
    }
    seen.add(pack.name);
    if (typeof pack.path !== "string" || !/^packs\/[a-z0-9][a-z0-9_-]*$/.test(pack.path)) {
      throw new Error(`Pack ${pack.name} must use a path such as packs/${pack.name}.`);
    }
    if (seenPaths.has(pack.path)) throw new Error(`Duplicate pack output path: ${pack.path}`);
    seenPaths.add(pack.path);
    return {
      name: pack.name,
      type: pack.type,
      systemId: pack.system || (pack.name.endsWith("-generic") ? "generic" : moduleSystem),
      source: path.join(projectRoot, "packs-src", pack.name),
      destination: path.join(getModuleDirectory(outRoot, projectRoot), ...pack.path.split("/")),
    };
  });
  if (pack === undefined) return jobs;
  const selected = jobs.filter((job) => job.name === pack);
  if (selected.length === 0) throw new Error("Unknown declared pack: " + pack);
  return selected;
}

/** Convert a Foundry type or display name to a portable filename component. */
function slug(value) {
  return value.normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/['’]/gu, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Use the actual document type, including Folder entries inside a pack. */
function sourceNamer(moduleId, systemId, packType) {
  if (typeof systemId !== "string" || !/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(systemId)) {
    throw new Error("Cannot use the declared system ID in a compendium filename: " + systemId);
  }
  const used = new Set();
  return (doc, { documentType }) => {
    const prefix = [moduleId, slug(documentType ?? packType), systemId].join("-") + "-";
    const id = encodeURIComponent(doc._id);
    const title = slug(doc.name ?? "") || "document";
    function filename(suffix) {
      const room = 255 - Buffer.byteLength(prefix + suffix + ".json");
      if (room < 1) throw new Error("The filename prefix and document ID are too long for a portable filename.");
      return prefix + title.slice(0, room).replace(/-+$/u, "") + suffix + ".json";
    }
    let name = filename("-" + id);
    // IDs may differ only by case. Keep both files on case-insensitive filesystems.
    if (used.has(name.toLowerCase())) name = filename("-" + id + "~" + Buffer.from(doc._id).toString("hex"));
    used.add(name.toLowerCase());
    return name;
  };
}

/**
 * Compile or extract the selected packs using the local Foundry CLI.
 * @param {{action?: "pack" | "unpack", projectRoot?: string, outRoot?: string, manifest?: import("./types.js").Manifest, pack?: string, force?: boolean, cli?: {compilePack: PackOperation, extractPack: PackOperation}}} [options]
 * @returns {Promise<void>}
 */
export async function runPacks({
  action = "pack",
  projectRoot = PROJECT_ROOT,
  outRoot = "dist",
  pack,
  manifest = readManifest(projectRoot),
  force = false,
  cli,
} = {}) {
  if (!["pack", "unpack"].includes(action)) throw new Error("Choose pack or unpack.");
  const jobs = getPackJobs({ projectRoot, outRoot, pack, manifest });
  if (jobs.length === 0) {
    console.log("No compendium packs are declared.");
    return;
  }
  for (const job of jobs) {
    const input = action === "pack" ? job.source : job.destination;
    const output = action === "pack" ? job.destination : job.source;
    const inputStat = await fs.lstat(input).catch(() => null);
    if (!inputStat?.isDirectory() || inputStat.isSymbolicLink())
      throw new Error(`Missing pack input directory: ${input}`);
    const outputStat = await fs.lstat(output).catch(() => null);
    if (outputStat?.isSymbolicLink()) throw new Error(`Refusing to replace a pack link: ${output}`);
    if (outputStat && !force) {
      throw new Error(
        `Pack output already exists: ${output}. Close the Foundry world, preserve your changes, and pass --force to replace it.`,
      );
    }
  }
  const { compilePack, extractPack } = cli ?? (await import("@foundryvtt/foundryvtt-cli"));
  if (action === "pack") await prepareModuleDirectory({ projectRoot, outRoot });
  for (const job of jobs) {
    try {
      if (action === "pack") {
        await fs.mkdir(path.dirname(job.destination), { recursive: true });
        await compilePack(job.source, job.destination, { recursive: true, log: true });
      } else {
        await fs.mkdir(path.dirname(job.source), { recursive: true });
        await extractPack(job.destination, job.source, {
          clean: true,
          omitVolatile: true,
          log: true,
          transformName: sourceNamer(manifest.id, job.systemId, job.type),
        });
        if (!(await fs.readdir(job.source)).length) {
          await fs.writeFile(path.join(job.source, ".gitkeep"), "");
        }
      }
    } catch (error) {
      throw new Error(
        `Failed to ${action} ${job.name}: ${error.message}. Close any Foundry world using the pack before trying again.`,
        { cause: error },
      );
    }
  }
}

/**
 * Run the command with its parsed CLI options.
 */
async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      "out-root": { type: "string", default: "dist" },
      pack: { type: "string" },
      force: { type: "boolean", default: false },
    },
  });
  if (positionals.length > 1)
    throw new Error("Usage: node build/packs.js pack|unpack [--pack name] [--out-root path] [--force]");
  await runPacks({
    action: positionals[0] ?? "pack",
    outRoot: values["out-root"],
    pack: values.pack,
    force: values.force,
  });
}

if (isMain(import.meta.url)) await main().catch(reportError);
