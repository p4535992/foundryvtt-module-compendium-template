# Development

## README guidelines

Write the [project README](../README.md) for GMs and players. Explain what the module does, which Foundry versions and dependencies it needs, how to install and enable it, and how to use its features. Keep support links, credits and license notices.

When adapting this template, replace the sample description, badges, examples, manifest URL and support links with the new module’s own information. Remove template onboarding links once they no longer apply.

When creating or editing a module, maintainers and AI assistants must keep these topics in `wiki/development.md`. Do not copy them into the root README, even when merging template updates.

- Source trees, internal architecture, file naming and asset locations
- Local setup, build commands, formatting, tests and verification
- Changelog conventions, versioning, release workflows and distribution layouts

Keep the actual release history in [CHANGELOG.md](../CHANGELOG.md). Link to more detailed guides from this page when needed. Before publishing, preview the README and check that its instructions are useful to someone installing or using the module.

## Build profiles

| Profile    | Build command             | Installed content                                                                           |
| ---------- | ------------------------- | ------------------------------------------------------------------------------------------- |
| Compendium | `npm run build`           | All declared packs, including the native Adventure pack.                                    |
| Adventure  | `npm run build:adventure` | The same packs with Scene Packer registration and quick-start adventures at world creation. |

### Starter packs

Both profiles build the same 19 packs. Pack IDs follow **`<collection>-<system-id>`**. For example, the shared card pack uses `cards-generic` in `packs[].name` and `packFolders[].packs`, with editable files in `packs-src/cards-generic/` and a compiled database at `packs/cards-generic`. Foundry adds the module namespace to the collection key, such as `atlas-library.cards-generic`.

Use the pack’s display label for the text a GM sees in Foundry. [Pack inventory and rename example](../packs-src/README.md#rename-and-fill-a-pack)

## Build and open the sample

Both profiles require Library: Scene Packer 2.8.13 or later, declared in `src/module.json` under `relationships.requires`. The adventure profile registers its module and journal packs when Scene Packer is ready.

1. Use Node.js from `.nvmrc` and the npm version in the `packageManager` field of `package.json`. In the repository root, run `npm ci` to install dependencies and enable formatting of staged files before each local commit.
2. Run the command for your [build profile](#build-profiles). The compendium output is `dist/<module-id>/`. The adventure output is `dist/adventure/<module-id>/`.
3. With Foundry stopped, copy that output folder to `Data/modules/<module-id>/`. To link the output instead, copy `foundryconfig.example.json` to `foundryconfig.json`, set the absolute `dataPath` and run `npm run link` or `npm run link -- --profile adventure`. Install one profile at a time because they share the same module ID.
4. Enable Scene Packer and the module in a test world. Open **Compendium Packs** and check the journal and scene. With the adventure profile, [try the sample adventure](../README.md#try-the-sample-adventure) and verify the map note.

## Watch static files

Build the selected profile once, then start its watcher from the project root.

| Profile    | Initial build             | Watch for changes         |
| ---------- | ------------------------- | ------------------------- |
| Compendium | `npm run build`           | `npm run watch`           |
| Adventure  | `npm run build:adventure` | `npm run watch:adventure` |

While the watcher runs, edits, additions and deletions under `src/assets`, `src/lang`, `src/styles` and `src/templates` update that profile’s output. Reload Foundry to see the changes. A linked installation uses this output directly. If you installed a separate copy, update it manually.

Stop with Ctrl+C. Rebuild after changing the manifest, JavaScript or profile, or to pick up changes made while the watcher was stopped. The watcher never compiles or unpacks databases. Use the pack commands with the world closed when you change `packs-src`.

## Start a new module from this repository

1. **Set the identity.** Edit the ID, title, author, description and repository URLs in `src/module.json`. Use the same module ID for the top-level translation key in `src/lang/en.json`. Set the package name in `package.json`, keep its version aligned with the manifest, then run `npm install --package-lock-only`.
2. **Rename both media roots.** Under both `src/assets/images/custom/` and `src/assets/sounds/custom/`, rename `foundryvtt-module-compendium-template/` to your new module ID. Keep `shared/` for the default collection. If documents already reference media, update their complete paths, including any copies inside Adventure documents. Rebuild and reindex the renamed sources in Moulinette if you use it.
3. **Configure compendiums.** Choose the packs for your module. For each one, match its directory in `packs-src/` to its short ID in `packs[].name`, the directory under `packs/` in `packs[].path`, and the sidebar entry in `packFolders[].packs`. Keep the system suffix aligned with the pack’s `system` field. Set labels and ownership for the GM. If existing documents link to a renamed pack, update their compendium UUIDs, including any copies inside Adventure documents.
4. **Replace the sample content.** Author one top-level Foundry document per source JSON in `packs-src/<pack-name>/`. File names follow `[MODULE ID]-[TYPE]-[SYSTEM ID]-[OTHER].json`. Use `generic` for documents in a pack shared across systems. For the example scene in an `atlas-library` fork, this gives `atlas-library-scene-generic-the-lantern-landing-LsCrossingMap001.json`. Rename the filename prefix when changing the module ID. Preserve an existing document’s `_id`, `_key` and linked IDs when moving it. New documents can be created in Foundry and extracted with `unpack`. [Full filename rules](authoring.md#name-compendium-json-files)
5. **Update the README.** Follow the [README guidelines](#readme-guidelines) and replace the sample content, installation and support links.
6. **Verify the result.** Run `npm run check` to test and compile both profiles in fresh directories. The release checks verify the compiled packs declared by your manifest. Import your build into a fresh Foundry world and open the linked media and documents. [Manual checks](authoring.md#verify-an-installation)

## Filename guidelines

These conventions apply to files under `src/`.

- **Source files** use lowercase letters and hyphens between words, as in `settings-reset.js`.
- **Images, video, audio and other assets** should have filenames without whitespace. When an asset naming convention calls for it, replace spaces with underscores, as in `tavern_ambience.ogg`. Keep role suffixes such as `_PRT` and `_TKN`.

## Where to put media

Replace `<module-id>` with the `id` in `src/module.json`. The two `custom/` paths follow Moulinette’s publisher and pack layout. This template uses the module ID as publisher and `shared` as the collection. Inside it, choose a folder by how Foundry uses the file.

```text
src/assets/
|-- images/custom/<module-id>/shared/
|   |-- actors/    # Portrait on an actor sheet (PC, NPC or creature)
|   |-- tokens/    # Token image shown on the scene
|   |-- maps/      # Scene background or battle map
|   |-- tiles/     # Image placed as a tile, such as a rug or a roof
|   |-- items/     # Item icons, including equipment and spells
|   |-- cards/     # Card faces and backs
|   `-- artwork/   # Journal illustrations, handouts and adventure covers
`-- sounds/custom/<module-id>/shared/
    |-- ambience/  # Looping background audio, such as rain
    |-- effects/   # One-shot sounds, such as a bell
    `-- music/     # Music tracks
```

### Portrait and token filenames

Use the same base name for an actor's portrait and map token. Keep each image in its role folder and add the role suffix immediately before the extension. Prefer `_PRT` for portraits and `_TKN` for tokens, following the Token Variant Art examples `Dragon_PRT.png` and `Dragon_TKN.png`.

| Foundry image         | Preferred filename             | Alternative filename              |
| --------------------- | ------------------------------ | --------------------------------- |
| Actor sheet portrait  | `actors/harbor-guard_PRT.webp` | `actors/harbor-guard_Avatar.webp` |
| Prototype Token image | `tokens/harbor-guard_TKN.webp` | `tokens/harbor-guard_Token.webp`  |

If you use Token Variant Art, configure its **Portrait** and **Token** search filters to match the suffixes you use. For example, include `_PRT` in portrait searches and `_TKN` in token searches. [Token Variant Art search filters](https://github.com/Aedif/TokenVariants/wiki/Search-Filters)

With the module ID `atlas-library`, the installed token path is `modules/atlas-library/assets/images/custom/atlas-library/shared/tokens/harbor-guard_TKN.webp`. The actor's JSON belongs in the matching pack, such as `packs-src/actors-pf2e/`. [Media authoring and indexing](authoring.md#organize-media)

## Which identifier belongs where?

- **Module ID.** Read `id` from `src/module.json`. It identifies the installed module, supplies the collection namespace, names the folder below each `custom/` directory and prefixes each source JSON filename.
- **Media collection.** `shared/` holds files used by any number of scenes or packs. To group another set of media, create a sibling directory beside `shared/`.
- **Pack name.** Read `packs[].name` from the manifest. For example, `scenes-generic` is the pack displayed as **Locations**.
- **Scene ID.** Read `_id` in the scene JSON. The sample scene **The Lantern Landing** has the ID `LsCrossingMap001`.

## Development commands

| Task                                             | Command                                                                       |
| ------------------------------------------------ | ----------------------------------------------------------------------------- |
| Build or refresh resources                       | `npm run build` or `npm run build:adventure`                                  |
| Recompile one pack after editing its source JSON | `npm run pack -- --pack journals-generic --force`                             |
| Export an edited adventure to source JSON        | `npm run unpack -- --profile adventure --pack adventures-generic --force`     |
| Run CI checks locally                            | `npm run check`                                                               |
| Run integration tests only                       | `npm test`                                                                    |
| Prepare installable release assets               | `npm run release:prepare` or `npm run release:prepare -- --profile adventure` |

Close the world before running pack commands. A normal build preserves existing development databases. Use `unpack` to bring edits from Foundry back into source before rebuilding the pack with `--force`. Pass `--profile adventure` to target the adventure build's databases.

## Distribute a module

Release preparation compiles committed or working-tree source in a fresh directory. It writes `artifacts/<profile>/<version>/module.json` and `module.zip`, with the identical manifest inside the ZIP. A populated artifact directory is preserved. Move it aside before preparing the same version again.

To distribute your chosen profile, attach both files to a GitHub release tagged with the exact source version (for example `14.0.0`). Give users the stable manifest URL from the generated `module.json`. If you maintain separate products for both profiles, give each its own module ID and release feed.

Run `npm run check:workflows` to validate the local GitHub Actions files against `package.json` without contacting GitHub. The check also runs during `npm test`. Use `npm run check:dist` to compile and verify both profiles in temporary directories.

## GitHub Actions

| Workflow           | Trigger    | Result                                                                                                                          |
| ------------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Check**          | Manual run | Installs the lockfile with Node from `.nvmrc`, runs the tests, then builds and verifies both profiles in isolation.             |
| **Create Release** | Manual run | Runs the checks, builds the selected commit, verifies the manifest and ZIP, and publishes the release for the selected channel. |

Set `config.foundryReleaseProfile` in `package.json` to `compendium` or `adventure` before starting **Create Release**. The workflow reads the profile from the selected commit.

### Changelog

Add a dated section such as `## [14.0.1] - YYYY-MM-DD` with at least one change under `### Added`, `Changed` or another supported category in [CHANGELOG.md](../CHANGELOG.md). Use a valid calendar date. The workflow stamps the requested release version and repository URLs into the staged files, preserving the source files.

The **Check release notes in CHANGELOG.md** step runs before dependency installation. If it fails, open the run summary for the expected heading. For a manual release, commit the corrected notes and start a new run from that branch. Retrying the old run uses its original commit.

### Check a package locally

To verify a workflow package locally, run `npm run release:package -- --tag 14.0.0 --repository OWNER/REPO`, then `npm run verify:package -- --artifacts artifacts --tag 14.0.0 --repository OWNER/REPO`. This produces the manifest, ZIP and release-note sections under `artifacts/`. The standalone `release:prepare` command above is also available for local stable builds. [Check workflow](../.github/workflows/check.yml) · [Release workflow](../.github/workflows/release.yml)
