/**
 * Prepare archives, manifests and release notes.
 * @module
 */

/** @import { ChangelogEntry, PackageInput, PackageOutput } from "./types.js" */

import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import os from "node:os";
import { parseArgs } from "node:util";
import { PROJECT_ROOT, isMain, reportError } from "./config.js";
import { buildContent, getProfile } from "./content.js";
import { encodeZip } from "./zip.js";
import {
  collectModuleFiles,
  extractChangelogEntry,
  parseReleaseTag,
  releaseUrls,
  validateModuleId,
  verifyModuleFiles,
  verifyPackage,
} from "./verify-package.js";

/** Opening marker for managed installation notes. */
export const INSTALL_SECTION_START = "<!-- foundry-module-template:installation:start -->";
/** Closing marker for managed installation notes. */
export const INSTALL_SECTION_END = "<!-- foundry-module-template:installation:end -->";
/** Opening marker for managed release changes. */
export const CHANGELOG_SECTION_START = "<!-- foundry-module-template:changelog:start -->";
/** Closing marker for managed release changes. */
export const CHANGELOG_SECTION_END = "<!-- foundry-module-template:changelog:end -->";
const ARTIFACT_NAMES = ["module.json", "module.zip", "install-section.md", "changelog-section.md"];

/**
 * Validate the release notes before clearing previous artifacts.
 * @param {string} directory
 * @param {string} projectRoot
 * @param {string} tag
 * @param {string} [moduleDirectory]
 * @returns {string}
 */
function prepareArtifactDirectory(directory, projectRoot, tag, moduleDirectory) {
  extractChangelogEntry(fs.readFileSync(path.join(projectRoot, "CHANGELOG.md"), "utf8"), tag);
  const output = path.resolve(directory);
  if (moduleDirectory) {
    const relative = path.relative(path.resolve(moduleDirectory), output);
    if (relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative))) {
      throw new Error("Release artifacts must be outside the module directory.");
    }
  }
  if (output === PROJECT_ROOT || output === path.parse(output).root) {
    throw new Error("Use a dedicated artifacts directory.");
  }
  for (const name of ["src", "packs-src", "build", "utils", "wiki", "tests", ".github", ".git"]) {
    const relative = path.relative(path.join(PROJECT_ROOT, name), output);
    if (relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative))) {
      throw new Error("Artifacts must not replace project source files.");
    }
  }
  if (fs.existsSync(output) && fs.lstatSync(output).isSymbolicLink()) {
    throw new Error("Artifacts directory cannot be a symbolic link.");
  }
  fs.mkdirSync(output, { recursive: true });
  for (const name of ARTIFACT_NAMES) {
    const filename = path.join(output, name);
    if (
      fs.existsSync(filename) ||
      (() => {
        try {
          return fs.lstatSync(filename).isSymbolicLink();
        } catch {
          return false;
        }
      })()
    ) {
      const stat = fs.lstatSync(filename);
      if (stat.isDirectory()) throw new Error("Artifact filename is occupied by a directory: " + name);
      fs.unlinkSync(filename);
    }
  }
  return output;
}

/**
 * Replace a generated file after writing all of its bytes.
 * @param {string} filename
 * @param {Buffer} bytes
 * @returns {void}
 */
function writeAtomic(filename, bytes) {
  const temporary = filename + "." + process.pid + "." + randomUUID() + ".tmp";
  try {
    fs.writeFileSync(temporary, bytes, { flag: "wx" });
    fs.renameSync(temporary, filename);
  } finally {
    fs.rmSync(temporary, { force: true });
  }
}

/**
 * Render installation instructions with the exact release URLs.
 * @param {{tag: string, repository: string, moduleId: string}} options
 * @returns {string}
 */
export function renderInstallationSection({ tag, repository, moduleId }) {
  validateModuleId(moduleId);
  const { version } = parseReleaseTag(tag);
  const urls = releaseUrls(repository, tag);
  const tokens = {
    MODULE_ID: moduleId,
    VERSION: version,
    TAG: tag,
    MANIFEST_URL: urls.attachedManifest,
    DOWNLOAD_URL: urls.download,
    LATEST_RELEASE_URL: urls.latestRelease,
    UPDATE_MANIFEST_URL: urls.manifest,
    UPDATE_POLICY: urls.prerelease
      ? "This installation is pinned to this exact prerelease. It does not automatically follow later prereleases or the stable feed. To switch versions, install the manifest attached to the release you choose. Its pinned manifest is:"
      : "This installation follows the latest stable update feed. Future stable updates are discovered through this manifest:",
  };
  let text = fs.readFileSync(path.join(PROJECT_ROOT, ".github", "RELEASE_TEMPLATE.md"), "utf8");
  for (const [key, value] of Object.entries(tokens)) text = text.replaceAll("{{" + key + "}}", value);
  if (/\{\{[A-Z_]+\}\}/u.test(text)) throw new Error("Release template contains an unknown placeholder.");
  if (!text.includes(INSTALL_SECTION_START) || !text.includes(INSTALL_SECTION_END)) {
    throw new Error("Release template must contain the managed installation section markers.");
  }
  return text.trimEnd();
}

/**
 * Format a validated changelog entry for the release body.
 * @param {ChangelogEntry} entry
 * @returns {string}
 */
export function renderChangelogSection(entry) {
  return [
    CHANGELOG_SECTION_START,
    "## Changes in " + entry.version,
    "",
    "Changelog date: " + entry.date + ".",
    "",
    entry.body,
    CHANGELOG_SECTION_END,
  ].join("\n");
}

/**
 * Replace one marked release section while preserving surrounding prose.
 * @param {string} existingBody
 * @param {string} section
 * @param {string} startMarker
 * @param {string} endMarker
 * @returns {string}
 */
function replaceManagedSection(existingBody, section, startMarker, endMarker) {
  const body = existingBody ?? "";
  if (typeof body !== "string") throw new Error("Existing release body must be a string.");
  const start = body.indexOf(startMarker);
  const end = body.indexOf(endMarker);
  if (start === -1 && end === -1) {
    const separator = !body || body.endsWith("\n\n") ? "" : body.endsWith("\n") ? "\n" : "\n\n";
    return body + separator + section + "\n";
  }
  if (
    start < 0 ||
    end < start ||
    body.indexOf(startMarker, start + startMarker.length) !== -1 ||
    body.indexOf(endMarker, end + endMarker.length) !== -1
  ) {
    throw new Error("Release body has ambiguous generated-section markers; preserve it and fix the markers manually.");
  }
  return body.slice(0, start) + section + body.slice(end + endMarker.length);
}

/**
 * Update installation and changelog sections in an existing release description.
 * @param {string} existingBody
 * @param {string} installationSection
 * @param {string} [changelogSection]
 * @returns {string}
 */
export function updateReleaseBody(existingBody, installationSection, changelogSection) {
  const body = changelogSection
    ? replaceManagedSection(existingBody, changelogSection, CHANGELOG_SECTION_START, CHANGELOG_SECTION_END)
    : existingBody;
  return replaceManagedSection(body, installationSection, INSTALL_SECTION_START, INSTALL_SECTION_END);
}

/**
 * Produce an installable ZIP and a byte-identical standalone manifest.
 * @param {PackageInput} options
 * @returns {PackageOutput}
 */
export function packageExistingDirectory({
  moduleDirectory,
  artifactDirectory,
  tag,
  repository,
  projectRoot = PROJECT_ROOT,
}) {
  const { version } = parseReleaseTag(tag);
  const urls = releaseUrls(repository, tag);
  const output = prepareArtifactDirectory(artifactDirectory, projectRoot, tag, moduleDirectory);
  const files = collectModuleFiles(moduleDirectory);
  if (!files.has("module.json")) throw new Error("Built module.json is missing.");
  const manifest = JSON.parse(files.get("module.json").toString("utf8"));
  validateModuleId(manifest.id);
  Object.assign(manifest, {
    version,
    url: urls.repositoryUrl,
    manifest: urls.manifest,
    download: urls.download,
  });
  const manifestBytes = Buffer.from(JSON.stringify(manifest, null, 4) + "\n");
  files.set("module.json", manifestBytes);
  const { changelog } = verifyModuleFiles(files, { tag, repository, projectRoot, release: true });
  const archiveFiles = new Map([...files].map(([name, bytes]) => [manifest.id + "/" + name, bytes]));
  const zipBytes = encodeZip(archiveFiles);
  const manifestPath = path.join(output, "module.json");
  const zipPath = path.join(output, "module.zip");
  try {
    writeAtomic(manifestPath, manifestBytes);
    writeAtomic(zipPath, zipBytes);
    verifyPackage({ manifestPath, zipPath, tag, repository, projectRoot });
    const section = renderInstallationSection({ tag, repository, moduleId: manifest.id });
    writeAtomic(path.join(output, "install-section.md"), section + "\n");
    writeAtomic(path.join(output, "changelog-section.md"), renderChangelogSection(changelog) + "\n");
  } catch (error) {
    for (const name of ARTIFACT_NAMES) fs.rmSync(path.join(output, name), { force: true });
    throw error;
  }
  return { manifest, manifestPath, zipPath, projectRoot, fileCount: files.size };
}

/** Package a fresh content build for the selected tag without touching development packs. */
async function main() {
  const { values } = parseArgs({
    options: {
      tag: { type: "string" },
      repository: { type: "string" },
      artifacts: { type: "string", default: "artifacts" },
      profile: { type: "string" },
    },
  });
  const tag = values.tag ?? process.env.RELEASE_TAG;
  const repository = values.repository ?? process.env.GITHUB_REPOSITORY;
  releaseUrls(repository, tag);
  const pkg = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, "package.json"), "utf8"));
  const profile = values.profile ?? pkg.config?.foundryReleaseProfile ?? "compendium";
  const manifest = await getProfile(profile);
  if (pkg.version !== manifest.version) throw new Error("The package and source manifest versions must match.");
  extractChangelogEntry(fs.readFileSync(path.join(PROJECT_ROOT, "CHANGELOG.md"), "utf8"), tag);
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), "foundry-release-"));
  try {
    const moduleDirectory = await buildContent({ outRoot: stage, manifest });
    const output = packageExistingDirectory({
      moduleDirectory,
      artifactDirectory: path.resolve(PROJECT_ROOT, values.artifacts),
      tag,
      repository,
    });
    console.log("Prepared " + profile + " release " + tag + " at " + output.zipPath);
  } finally {
    fs.rmSync(stage, { recursive: true, force: true });
  }
}

if (isMain(import.meta.url)) await main().catch(reportError);
