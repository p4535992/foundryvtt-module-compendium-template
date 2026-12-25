import assert from "node:assert/strict";
import { EventEmitter, once } from "node:events";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { extractPack } from "@foundryvtt/foundryvtt-cli";
import { PROJECT_ROOT } from "../build/config.js";
import { buildContent, getProfile, releaseContent } from "../build/content.js";
import { getPackJobs, runPacks } from "../build/packs.js";
import { watchContent } from "../build/watch.js";
import { decodeZip } from "../build/zip.js";

async function fixture(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "foundry-starter-test-"));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  for (const name of ["src", "profiles", "packs-src", "package.json", "LICENSE", "CHANGELOG.md", "README.md", "wiki"]) {
    await fs.cp(path.join(PROJECT_ROOT, name), path.join(root, name), { recursive: true });
  }
  await fs.mkdir(path.join(root, "src", "tests"), { recursive: true });
  await fs.writeFile(path.join(root, "src", "tests", "fixture.json"), "{}");
  return root;
}

// These round-trip tests use their own pack names and IDs so authors can rename or replace every starter.
async function toolingFixture(t) {
  const root = await fixture(t);
  const manifestPath = path.join(root, "src/module.json");
  const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
  const journal = { _id: "LjCrossingLog001", name: "The Ferrymans Log", pages: [
    { _id: "LpCrossingLog001", name: "Log", type: "text" },
  ] };
  const scene = { _id: "LsCrossingMap001", name: "The Lantern Landing", notes: [
    { _id: "LnCrossingPin001", pageId: journal.pages[0]._id, entryId: journal._id },
  ] };
  const cases = [
    ["journals", "JournalEntry", "journal-entry-generic-the-ferrymans-log", { ...journal, _key: "!journal!" + journal._id,
      pages: [{ ...journal.pages[0], _key: "!journal.pages!" + journal._id + "." + journal.pages[0]._id }] }],
    ["scenes", "Scene", "scene-generic-the-lantern-landing", { ...scene, _key: "!scenes!" + scene._id,
      notes: [{ ...scene.notes[0], _key: "!scenes.notes!" + scene._id + "." + scene.notes[0]._id }] }],
    ["adventures-generic", "Adventure", "adventure-generic-voyage", { _id: "LaCrossingAdv001", _key: "!adventures!LaCrossingAdv001",
      name: "Voyage", scenes: [scene], journal: [journal] }],
    ["empty", "Macro", null, null],
  ];
  manifest.packs = [];
  delete manifest.relationships.systems;
  await fs.rm(path.join(root, "packs-src"), { recursive: true });
  for (const [name, type, slug, doc] of cases) {
    manifest.packs.push({ name, label: name, type, path: "packs/" + name });
    const dir = path.join(root, "packs-src", name);
    await fs.mkdir(dir, { recursive: true });
    if (doc) await fs.writeFile(path.join(dir, manifest.id + "-" + slug + "-" + doc._id + ".json"), JSON.stringify(doc));
    else await fs.writeFile(path.join(dir, ".gitkeep"), "");
  }
  manifest.packFolders = [{ name: "Test", packs: manifest.packs.map((pack) => pack.name) }];
  await fs.writeFile(manifestPath, JSON.stringify(manifest));
  await fs.writeFile(path.join(root, "profiles/adventure.json"), "{}");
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
    const mapPath = "assets/images/shared/maps/river-crossing.svg";
    const soundPath = "assets/sounds/shared/effects/ferry-bell.ogg";
    const sound = Buffer.from([0x4f, 0x67, 0x67, 0x53]);
    await fs.writeFile(path.join(projectRoot, "src", soundPath), sound);
    const map = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"/>');
    await fs.writeFile(path.join(projectRoot, "src", mapPath), map);
    const release = await releaseContent({ projectRoot, profile, manifest });
    const files = decodeZip(await fs.readFile(path.join(release, "module.zip")));
    assert.ok([...files.keys()].every((name) => !name.startsWith(manifest.id + "/wiki/")));
    const get = (name) => files.get(manifest.id + "/" + name);
    assert.deepEqual(get("module.json"), await fs.readFile(path.join(release, "module.json")));
    const packaged = JSON.parse(get("module.json"));
    assert.equal(packaged.download, `${manifest.url}/releases/download/${manifest.version}/module.zip`);
    const dependency = packaged.relationships.requires.find((entry) => entry.id === "scene-packer");
    assert.deepEqual(dependency, { id: "scene-packer", type: "module", compatibility: { minimum: "2.8.13" } });
    assert.ok(!packaged.relationships.recommends?.some((entry) => entry.id === "scene-packer"));
    for (const name of ["LICENSE", "README.md", "CHANGELOG.md", "THIRD_PARTY_NOTICES.md"]) {
      assert.equal(get(name), undefined);
    }
    assert.ok([...files.keys()].every((name) => !name.includes("/tests/") && !name.includes("/packs-src/")));
    assert.deepEqual(get(mapPath), map);
    assert.deepEqual(get(soundPath), sound);
    assert.ok([...files.keys()].every((key) => !key.endsWith("/.gitkeep")));
    assert.deepEqual(packaged.packs, manifest.packs);
    assert.deepEqual(manifest.packFolders.flatMap((f) => f.packs).sort(), manifest.packs.map((p) => p.name).sort());
    assert.equal(get("scene-packer.js") !== undefined, profile === "adventure");
    assert.deepEqual(packaged.esmodules,
      profile === "adventure" ? ["settings-reset.js", "scene-packer.js"] : ["settings-reset.js"]);
    assert.ok(get("settings-reset.js"));
    const english = packaged.languages.find((language) => language.lang === "en");
    assert.ok(JSON.parse(get(english.path))[manifest.id].Settings.Reset.Label);
    const installed = path.join(projectRoot, "installed");
    for (const [file, contents] of files) {
      assert.ok(file.startsWith(manifest.id + "/"));
      assert.doesNotMatch(file, /(?:node_modules|packs-src|\/LOCK$|\/LOG$)/);
      const full = path.join(installed, file);
      await fs.mkdir(path.dirname(full), { recursive: true });
      await fs.writeFile(full, contents);
    }
    for (const pack of manifest.packs) {
      const dir = path.join(installed, manifest.id, pack.path);
      const restored = path.join(projectRoot, "verify", pack.name);
      await extractPack(dir, restored, { clean: true });
      const expected = [];
      const source = path.join(projectRoot, "packs-src", pack.name);
      for (const filename of await fs.readdir(source, { recursive: true })) {
        if (!filename.endsWith(".json")) continue;
        const doc = JSON.parse(await fs.readFile(path.join(source, filename), "utf8"));
        if (doc._key) expected.push(doc._key);
      }
      const actual = [];
      for (const filename of await fs.readdir(restored)) {
        actual.push(JSON.parse(await fs.readFile(path.join(restored, filename), "utf8"))._key);
      }
      assert.deepEqual(actual.sort(), expected.sort(), pack.name);
    }
  });
}

test("development builds preserve local packs and selected pack/unpack works in both directions", async (t) => {
  const projectRoot = await toolingFixture(t);
  const manifest = await getProfile("adventure", projectRoot);
  const options = { projectRoot, outRoot: "dist/adventure", manifest };
  await buildContent(options);
  const input = path.join(projectRoot, "packs-src/journals", manifest.id + "-journal-entry-generic-the-ferrymans-log-LjCrossingLog001.json");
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
  assert.equal(filename, manifest.id + "-journal-entry-generic-revised-log-" + journal._id + ".json");
  const restored = JSON.parse(await fs.readFile(path.join(jobs[0].source, filename), "utf8"));
  assert.equal(restored.name, journal.name);
  assert.equal(restored.pages[0]._id, journal.pages[0]._id);
});

test("unpack preserves the example filenames, document IDs and links across all packs", async (t) => {
  const projectRoot = await toolingFixture(t);
  const manifest = await getProfile("adventure", projectRoot);
  const options = { projectRoot, outRoot: "dist/adventure", manifest };
  const jobs = getPackJobs(options);
  const expected = new Map();
  for (const job of jobs) expected.set(job.name, await fs.readdir(job.source));
  await runPacks(options);
  await runPacks({ ...options, action: "unpack", force: true });
  for (const job of jobs) {
    const before = expected.get(job.name).filter((name) => name !== ".gitkeep");
    const after = await fs.readdir(job.source);
    assert.deepEqual(after, before.length ? before : [".gitkeep"]);
  }
  await runPacks({ ...options, force: true });
  const adventure = await unpackOne(jobs.find((job) => job.name === "adventures-generic").destination, path.join(projectRoot, "verify"));
  assert.equal(adventure.scenes[0].notes[0].pageId, adventure.journal[0].pages[0]._id);
});

test("export uses the renamed module ID, handles same-name entries and recognizes pack folders", async (t) => {
  const projectRoot = await toolingFixture(t);
  const manifestPath = path.join(projectRoot, "src/module.json");
  const manifest = await getProfile("compendium", projectRoot);
  manifest.id = "marsh-library";
  manifest.packs.find((pack) => pack.name === "journals").system = "pf2e";
  await fs.writeFile(manifestPath, JSON.stringify(manifest));
  const options = { projectRoot, manifest, pack: "journals" };
  const [job] = getPackJobs(options);
  const [original] = await fs.readdir(job.source);
  await fs.unlink(path.join(job.source, original));
  const entries = [
    { _id: "FirstJournal0001", name: "Fée / Ferry" },
    { _id: "OtherJournal0001", name: "Fée / Ferry" },
    { _id: "FirstFolder00001", name: "Handouts" },
    { _id: "ThirdJournal0001", name: "水" },
    { _id: "firstJournal0001", name: "Fée / Ferry" },
  ];
  for (const [i, doc] of entries.entries()) {
    const collection = i === 2 ? "folders" : "journal";
    await fs.writeFile(path.join(job.source, i + ".json"), JSON.stringify({ ...doc, _key: "!" + collection + "!" + doc._id }));
  }
  await runPacks(options);
  await runPacks({ ...options, action: "unpack", force: true });
  assert.deepEqual((await fs.readdir(job.source)).sort(), [
    "marsh-library-folder-pf2e-handouts-FirstFolder00001.json",
    "marsh-library-journal-entry-pf2e-document-ThirdJournal0001.json",
    "marsh-library-journal-entry-pf2e-fee-ferry-FirstJournal0001.json",
    "marsh-library-journal-entry-pf2e-fee-ferry-OtherJournal0001.json",
    "marsh-library-journal-entry-pf2e-fee-ferry-firstJournal0001~" + Buffer.from("firstJournal0001").toString("hex") + ".json",
  ]);
});

test("unpack respects pack systems and shared packs before falling back to the module system", async (t) => {
  const projectRoot = await toolingFixture(t);
  const manifest = await getProfile("adventure", projectRoot);
  manifest.relationships.systems = [{ id: "dnd5e", type: "system" }];
  manifest.packs.find((pack) => pack.name === "journals").system = "pf2e";
  const options = { projectRoot, manifest };
  await runPacks(options);
  await runPacks({ ...options, action: "unpack", force: true });
  const sceneDir = path.join(projectRoot, "packs-src/scenes");
  const journalDir = path.join(projectRoot, "packs-src/journals");
  const sceneSuffix = "-the-lantern-landing-LsCrossingMap001.json";
  assert.deepEqual(await fs.readdir(sceneDir), [manifest.id + "-scene-dnd5e" + sceneSuffix]);
  assert.deepEqual(await fs.readdir(journalDir), [manifest.id + "-journal-entry-pf2e-the-ferrymans-log-LjCrossingLog001.json"]);
  const sharedDir = path.join(projectRoot, "packs-src/adventures-generic");
  assert.deepEqual(await fs.readdir(sharedDir), [manifest.id + "-adventure-generic-voyage-LaCrossingAdv001.json"]);
  manifest.relationships.systems.push({ id: "pf2e", type: "system" });
  await runPacks({ ...options, action: "unpack", pack: "scenes", force: true });
  assert.deepEqual(await fs.readdir(sceneDir), [manifest.id + "-scene-generic" + sceneSuffix]);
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

for (const profile of ["compendium", "adventure"]) {
  test(profile + " watcher updates static resources and leaves installed packs alone", async (t) => {
    const projectRoot = await fixture(t);
    const outRoot = profile === "adventure" ? "dist/adventure" : "dist";
    const manifest = await getProfile(profile, projectRoot);
    await assert.rejects(watchContent({ projectRoot, profile }), /Build the selected profile/);
    const target = await buildContent({ projectRoot, outRoot, manifest });
    const pack = path.join(target, manifest.packs[0].path);
    const current = await fs.readFile(path.join(pack, "CURRENT"));
    const sentinel = path.join(pack, "live-edit");
    await fs.writeFile(sentinel, "world edit");
    const extra = path.join(target, "assets/local.txt");
    await fs.writeFile(extra, "local");
    const events = new EventEmitter();
    const errors = [];
    const close = await watchContent({
      projectRoot, profile,
      onChange: () => events.emit("settled"),
      onError(error) {
        errors.push(error);
        events.emit("settled");
      },
    });
    async function sync(change) {
      const settled = once(events, "settled", { signal: AbortSignal.timeout(4000) });
      await Promise.all([settled, change()]);
      assert.deepEqual(errors, []);
    }
    try {
      const source = path.join(projectRoot, "src");
      const file = path.join(source, "assets/images/shared/maps/example.txt");
      const copied = path.join(target, "assets/images/shared/maps/example.txt");
      await fs.writeFile(path.join(source, "tests/ignore.txt"), "ignore");
      await fs.writeFile(path.join(source, "assets/.gitkeep"), "");
      await sync(() => fs.writeFile(file, "first"));
      assert.equal(await fs.readFile(copied, "utf8"), "first");
      await sync(() => fs.writeFile(file, "updated"));
      assert.equal(await fs.readFile(copied, "utf8"), "updated");
      await sync(() => fs.unlink(file));
      await assert.rejects(fs.stat(copied), { code: "ENOENT" });
      const soundFile = path.join(source, "assets/sounds/shared/effects/example.ogg");
      const copiedSound = path.join(target, "assets/sounds/shared/effects/example.ogg");
      const sound = Buffer.from([0x4f, 0x67, 0x67, 0x53]);
      await sync(() => fs.writeFile(soundFile, sound));
      assert.deepEqual(await fs.readFile(copiedSound), sound);
      await sync(() => fs.unlink(soundFile));
      await assert.rejects(fs.stat(copiedSound), { code: "ENOENT" });
      await sync(() => fs.writeFile(path.join(source, "lang/test.json"), "{}"));
      assert.equal(await fs.readFile(path.join(target, "lang/test.json"), "utf8"), "{}");
    } finally {
      await close();
    }
    assert.deepEqual(errors, []);
    for (const name of ["tests/ignore.txt", "assets/.gitkeep"]) {
      await assert.rejects(fs.stat(path.join(target, name)), { code: "ENOENT" });
    }
    assert.equal(await fs.readFile(extra, "utf8"), "local");
    assert.equal(await fs.readFile(sentinel, "utf8"), "world edit");
    assert.deepEqual(await fs.readFile(path.join(pack, "CURRENT")), current);
    await fs.writeFile(path.join(target, "module.json"), JSON.stringify({ ...manifest, id: "different-module" }));
    await assert.rejects(watchContent({ projectRoot, profile }), /ownership or module ID changed/);
  });
}
