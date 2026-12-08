# Foundry VTT Compendium and Adventure Template

Use this template to publish a content library or an importable adventure for Foundry VTT 14. Both profiles work with system-neutral content. The included scene, journal and short adventure form a working example you can replace.

| Profile | Build command | Installed content |
| --- | --- | --- |
| Compendium | `npm run build` | All declared packs, including the native Adventure pack. This profile loads no module scripts. |
| Adventure | `npm run build:adventure` | The same pack catalog, with Scene Packer registration and Foundry quick-start adventures at world creation. |

## Starter packs

Both profiles build the same 15 packs. Each directory in `packs-src/` uses **`<module-id>-<collection>-<system-id>`**. For a module called `atlas-library`, its D&D5e card deck goes in `packs-src/atlas-library-cards-dnd5e/`. Use the same name in `packs[].name`, `packs[].path` (after `packs/`) and `packFolders[].packs` in the manifest.

- **D&D5e and PF2e** each have an empty pack for actors, items, cards, macros, playlists and roll tables. Each pack declares its game system and has a tracked `.gitkeep` in its source directory.
- **Shared examples** use the suffix `-generic` and omit the manifest’s `system` field. Look for pack names ending in `-journals-generic` for the handout, `-scenes-generic` for the location, or `-adventures-generic` for the importable adventure.

Use the pack’s display label for the text a GM sees in Foundry. [Pack inventory and rename example](packs-src/README.md#rename-and-fill-a-pack)

## Required Foundry module

Both profiles require **Library: Scene Packer** (`scene-packer`, version **2.8.13 or later**). Install it from **Setup → Add-on Modules → Install Module**, then enable it with your content module in the world's **Manage Modules** dialog. The shared requirement is declared in `src/module.json` under `relationships.requires` and is included in both release manifests. [Scene Packer package](https://foundryvtt.com/packages/scene-packer/)

In the adventure profile, the GM can use **Pack Scene** to prepare a scene with linked journals, actors or playlists, and **Asset Report** to check its media paths before distribution. The template registers the adventure module and its journal packs when Scene Packer signals it is ready. Both profiles can distribute their assets using the Moulinette folder layout. Installing Moulinette Media Search is optional. [Scene Packer authoring steps](wiki/authoring.md#use-scene-packer-with-individual-scenes)

## Build and open the sample

1. Install Node.js 24.14.1 or later in the 24.x line. From the repository directory, run `npm ci`.
2. Run the build command for your profile. The compendium output is `dist/<module-id>/`. The adventure output is `dist/adventure/<module-id>/`.
3. With Foundry stopped, copy that output folder to `Data/modules/<module-id>/` in your Foundry user data directory. For a development link, copy `foundryconfig.example.json` to `foundryconfig.json`, set the absolute `dataPath` and run `npm run link` or `npm run link -- --profile adventure`. Install one profile at a time because they share the same module ID.
4. Open a test world as GM, enable **Library: Scene Packer** and **Foundry VTT Content Template** in **Manage Modules**, then open **Compendium Packs**.
5. For the adventure profile, open **Adventures → The Last Crossing → Import Adventure**. Open the imported scene **The Lantern Landing** and double-click its map note. It opens the **Last crossing** page of **The Ferryman’s Log**. Re-importing an adventure can replace world documents with matching IDs.

## Where to put media

The template follows Moulinette’s media layout directly under `src/assets/`. The example below uses `atlas-library` as the module ID and `shared` as the collection name.

```mermaid
flowchart LR
    assets["src/assets/"] --> images["images/"] & sounds["sounds/"]
    images --> imageCollection["custom/atlas-library/shared/"]
    sounds --> soundCollection["custom/atlas-library/shared/"]
    imageCollection --> artwork["artwork/"] & maps["maps/"] & tiles["tiles/"] & tokens["tokens/"]
    soundCollection --> ambience["ambience/"] & effects["effects/"] & music["music/"]
```

For example, add a map to `src/assets/images/custom/atlas-library/shared/maps/harbor.webp`. In Foundry, select `modules/atlas-library/assets/images/custom/atlas-library/shared/maps/harbor.webp`. [Media authoring and indexing](wiki/authoring.md#organize-media)

## Which identifier belongs where?

- **Module ID.** Read `id` from `src/module.json`. It names the installed module, the folder below each `custom/` directory, and the prefix of every pack name and source JSON filename.
- **Media collection.** `shared/` holds files used by any number of scenes or packs. To group another set of media, create a sibling directory beside `shared/`.
- **Pack name.** Read `packs[].name` from the manifest. For example, `foundryvtt-module-compendium-template-scenes-generic` is the pack displayed as **Locations**.
- **Scene ID.** Read `_id` in the scene JSON. The sample scene **The Lantern Landing** has the ID `LsCrossingMap001`.

## Start a new module from this repository

1. **Set the identity.** Edit the ID, title, author, description and repository URLs in `src/module.json`. Set the package name in `package.json`, keep its version aligned with the manifest, then run `npm install --package-lock-only`.
2. **Rename both media roots.** Under both `src/assets/images/custom/` and `src/assets/sounds/custom/`, rename `foundryvtt-module-compendium-template/` to your new module ID. Keep `shared/` for the default collection. If documents already reference media, update their complete paths, including any copies inside Adventure documents. Rebuild and reindex the renamed sources in Moulinette if you use it.
3. **Configure compendiums.** In `packs-src/`, rename each retained directory with your new module ID. In `src/module.json`, use the new name in `packs[].name`, `packs[].path` and `packFolders[].packs`. Keep the system suffix aligned with the pack’s `system` field. Set labels and ownership for the GM. If existing documents link to a renamed pack, update their compendium UUIDs, including any copies inside Adventure documents.
4. **Replace the sample content.** Author one top-level Foundry document per source JSON in `packs-src/<pack-name>/`. File names follow `[MODULE ID]-[TYPE]-[SYSTEM ID]-[OTHER].json`. Use `generic` for documents in a pack shared across systems. For the example scene in an `atlas-library` fork, this gives `atlas-library-scene-generic-the-lantern-landing-LsCrossingMap001.json`. Rename the filename prefix when changing the module ID. Preserve an existing document’s `_id`, `_key` and linked IDs when moving it. New documents can be created in Foundry and extracted with `unpack`. [Full filename rules](wiki/authoring.md#name-compendium-json-files)
5. **Verify the result.** Run `npm run check` to test and compile both profiles in fresh directories. The release checks verify the compiled packs declared by your manifest. Import your build into a fresh Foundry world and open the linked media and documents. [Manual checks](wiki/authoring.md#verify-an-installation)

## Development commands

| Task | Command |
| --- | --- |
| Build or refresh resources | `npm run build` or `npm run build:adventure` |
| Recompile one pack after editing its source JSON | `npm run pack -- --pack foundryvtt-module-compendium-template-journals-generic --force` |
| Export an edited adventure to source JSON | `npm run unpack -- --profile adventure --pack foundryvtt-module-compendium-template-adventures-generic --force` |
| Run CI checks locally | `npm run check` |
| Run integration tests only | `npm test` |
| Prepare installable release assets | `npm run release:prepare` or `npm run release:prepare -- --profile adventure` |

Close the world before running pack commands. A normal build preserves existing development databases. Use `unpack` to bring edits from Foundry back into source before rebuilding the pack with `--force`. Pass `--profile adventure` to target the adventure build's databases.

## Distribute a module

Release preparation compiles committed or working-tree source in a fresh directory. It writes `artifacts/<profile>/<version>/module.json` and `module.zip`, with the identical manifest inside the ZIP. A populated artifact directory is preserved. Move it aside before preparing the same version again.

To distribute your chosen profile, attach both files to a GitHub release tagged with the exact source version (for example `14.0.0`). Give users the stable manifest URL from the generated `module.json`. If you maintain separate products for both profiles, give each its own module ID and release feed.

## GitHub Actions

| Workflow | Trigger | Result |
| --- | --- | --- |
| **Check** | Branch push or manual run | Installs the lockfile with Node from `.nvmrc`, runs the tests, then builds and verifies both profiles in isolation. |
| **Create Release** | Numeric version tag or manual run | Builds the selected commit, verifies the manifest and ZIP, and creates a draft on a tag push. A manual run publishes the verified release for the selected channel. |

Set `config.foundryReleaseProfile` in `package.json` to `compendium` or `adventure` before tagging. Both triggers read it from the selected commit, so one version delivers the same profile when a draft is resumed. Add a dated section such as `## [14.0.1] - YYYY-MM-DD` with at least one change under `### Added`, `Changed` or another supported category in `CHANGELOG.md`. Use a valid calendar date. The workflow stamps the requested release version and repository URLs into the staged files, preserving the source files.

To verify a workflow package locally, run `npm run release:package -- --tag 14.0.0 --repository OWNER/REPO`, then `npm run verify:package -- --artifacts artifacts --tag 14.0.0 --repository OWNER/REPO`. This produces the manifest, ZIP and release-note sections under `artifacts/`. The standalone `release:prepare` command above is also available for local stable builds. [Check workflow](.github/workflows/check.yml) · [Release workflow](.github/workflows/release.yml)

## Project background

The layout, pack compilation, protected development directory and ZIP tooling are adapted from the [base module template](https://github.com/p4535992/foundryvtt-module-template/tree/23c187add894412442e5afb6aa32acfdbd26cb92). The upstream MIT notice is retained in [LICENSE](LICENSE). See the [authoring guide](wiki/authoring.md) for Scene Packer integration and system-specific content.
