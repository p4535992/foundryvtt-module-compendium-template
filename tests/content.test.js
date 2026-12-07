import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { extractPack } from "@foundryvtt/foundryvtt-cli";
import { PROJECT_ROOT } from "../build/config.js";
import { buildContent, getProfile, releaseContent } from "../build/content.js";
import { getPackJobs, runPacks } from "../build/packs.js";
import { decodeZip } from "../build/zip.js";

async function fixture(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "foundry-starter-test-"));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  for (const name of ["src", "profiles", "packs-src", "package.json", "LICENSE"]) {
    await fs.cp(path.join(PROJECT_ROOT, name), path.join(root, name), { recursive: true });
  }
  return root;
}

async function unpackOne(source, target) {
  await extractPack(source, target, { clean: true });
  const entries = await fs.readdir(target);
  assert.equal(entries.length, 1);
  return JSON.parse(await fs.readFile(path.join(target, entries[0]), "utf8"));
}

for (const profile of ["compendium", "adventure"]) {
  test(profile + " release includes usable databases and the exact installation manifest", async (t) => {
    const projectRoot = await fixture(t);
    const manifest = await getProfile(profile, projectRoot);
    const mapPath = "assets/maps/river-crossing.svg";
    const map = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"/>');
    await fs.writeFile(path.join(projectRoot, "src", mapPath), map);
    const release = await releaseContent({ projectRoot, profile, manifest });
    const files = decodeZip(await fs.readFile(path.join(release, "module.zip")));
    const get = (name) => files.get(manifest.id + "/" + name);
    assert.deepEqual(get("module.json"), await fs.readFile(path.join(release, "module.json")));
    assert.match(JSON.parse(get("module.json")).download, /\/14\.0\.0\/module\.zip$/);
    assert.ok(get("LICENSE"));
    assert.deepEqual(get(mapPath), map);
    assert.ok([...files.keys()].every((key) => !key.endsWith("/.gitkeep")));
    assert.deepEqual(manifest.packs.map((p) => p.name), profile === "adventure"
      ? ["journals", "scenes", "adventures"] : ["journals", "scenes"]);
    assert.deepEqual(manifest.packFolders.flatMap((f) => f.packs).sort(), manifest.packs.map((p) => p.name).sort());
    assert.equal(get("scene-packer.js") !== undefined, profile === "adventure");
    if (profile === "compendium") {
      assert.equal(manifest.esmodules, undefined);
      assert.equal(manifest.relationships, undefined);
    } else {
      assert.deepEqual(manifest.esmodules, ["scene-packer.js"]);
      assert.equal(manifest.relationships.recommends[0].id, "scene-packer");
      assert.equal(manifest.relationships.requires, undefined);
    }
    const installed = path.join(projectRoot, "installed");
    for (const [file, contents] of files) {
      assert.ok(file.startsWith(manifest.id + "/"));
      assert.doesNotMatch(file, /(?:node_modules|packs-src|\/LOCK$|\/LOG$)/);
      const full = path.join(installed, file);
      await fs.mkdir(path.dirname(full), { recursive: true });
      await fs.writeFile(full, contents);
    }
    const docs = {};
    for (const pack of manifest.packs) {
      const dir = path.join(installed, manifest.id, pack.path);
      docs[pack.name] = await unpackOne(dir, path.join(projectRoot, "verify", pack.name));
    }
    assert.equal(docs.journals.pages[0].type, "text");
    assert.equal(docs.scenes.initialLevel, docs.scenes.levels[0]._id);
    if (docs.adventures) {
      const { scenes: [scene], journal: [journal] } = docs.adventures;
      assert.equal(scene.journal, journal._id);
      assert.equal(scene.notes[0].entryId, journal._id);
      assert.equal(scene.notes[0].pageId, journal.pages[0]._id);
      assert.equal(scene.initialLevel, scene.levels[0]._id);
    }
  });
}

test("development builds preserve local packs and selected pack/unpack works in both directions", async (t) => {
  const projectRoot = await fixture(t);
  const manifest = await getProfile("adventure", projectRoot);
  const options = { projectRoot, outRoot: "dist/adventure", manifest };
  await buildContent(options);
  const input = path.join(projectRoot, "packs-src/journals/ferrymans-log.json");
  const journal = JSON.parse(await fs.readFile(input, "utf8"));
  journal.name = "Revised log";
  await fs.writeFile(input, JSON.stringify(journal));
  const jobs = getPackJobs({ ...options, pack: "journals" });
  await buildContent(options);
  const exported = path.join(projectRoot, "export");
  assert.notEqual((await unpackOne(jobs[0].destination, exported)).name, journal.name);
  await assert.rejects(runPacks({ ...options, pack: "journals" }), /already exists/);
  await runPacks({ ...options, pack: "journals", force: true });
  await runPacks({ ...options, action: "unpack", pack: "journals", force: true });
  const [filename] = await fs.readdir(jobs[0].source);
  const restored = JSON.parse(await fs.readFile(path.join(jobs[0].source, filename), "utf8"));
  assert.equal(restored.name, journal.name);
  assert.equal(restored.pages[0]._id, journal.pages[0]._id);
});

test("Scene Packer registers the active module and its journal packs on the GM ready hook", async (t) => {
  const root = await fixture(t);
  const id = "renamed-adventure";
  const dir = path.join(root, "prefix/modules", id);
  await fs.mkdir(dir, { recursive: true });
  const entry = path.join(dir, "scene-packer.mjs");
  await fs.copyFile(path.join(root, "src/scene-packer.js"), entry);
  const callbacks = new Map();
  const module = { id, title: "Test adventure", active: true, packs: new Map([["lore", { name: "lore", type: "JournalEntry" }]]) };
  t.after(() => { delete globalThis.Hooks; delete globalThis.game; });
  globalThis.Hooks = { once: (name, callback) => callbacks.set(name, callback) };
  globalThis.game = { user: { isGM: false }, modules: new Map([[id, module]]) };
  await import(pathToFileURL(entry));
  const calls = [];
  const ready = callbacks.get("scenePackerReady");
  ready({ Initialise: (options) => calls.push(options) });
  assert.equal(calls.length, 0);
  globalThis.game.user.isGM = true;
  ready({ Initialise: (options) => calls.push(options) });
  assert.deepEqual(calls, [{ moduleName: id, adventureName: module.title, journalPacks: [id + ".lore"], allowImportPrompts: false }]);
});
