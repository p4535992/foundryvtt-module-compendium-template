# Foundry VTT Compendium and Adventure Template

Use this template to publish a content library or an importable adventure for Foundry VTT. Both profiles work with system-neutral content. The included scene, journal and short adventure form a working example you can replace.

| Profile    | Build command             | Installed content                                                                                           |
| ---------- | ------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Compendium | `npm run build`           | All declared packs, including the native Adventure pack. This profile loads no module scripts.              |
| Adventure  | `npm run build:adventure` | The same pack catalog, with Scene Packer registration and Foundry quick-start adventures at world creation. |

## Starter packs

Both profiles build the same 19 packs. Pack IDs follow **`<collection>-<system-id>`**. For example, the shared card pack uses `cards-generic` in `packs[].name` and `packFolders[].packs`, with editable files in `packs-src/cards-generic/` and a compiled database at `packs/cards-generic`. Foundry adds the module namespace to the collection key, such as `atlas-library.cards-generic`.

- **D&D5e and PF2e** each have an empty pack for actors, items, cards, macros, playlists and roll tables. Each pack declares its game system and has a tracked `.gitkeep` in its source directory.
- **Empty shared packs** are `cards-generic`, `macros-generic`, `playlists-generic` and `tables-generic`. Use them for content that works across game systems.
- **Shared examples** use the suffix `-generic` and omit the manifest’s `system` field. Open `journals-generic` for the handout, `scenes-generic` for the location, or `adventures-generic` for the importable adventure.

Use the pack’s display label for the text a GM sees in Foundry. [Pack inventory and rename example](packs-src/README.md#rename-and-fill-a-pack)

## Required Foundry module

Both profiles require **Library: Scene Packer** (`scene-packer`, version **2.8.13 or later**). Install it from **Setup → Add-on Modules → Install Module**, then enable it with your content module in the world's **Manage Modules** dialog. The shared requirement is declared in `src/module.json` under `relationships.requires` and is included in both release manifests. [Scene Packer package](https://foundryvtt.com/packages/scene-packer/)

In the adventure profile, the GM can use **Pack Scene** to prepare a scene with linked journals, actors or playlists, and **Asset Report** to check its media paths before distribution. The template registers the adventure module and its journal packs when Scene Packer signals it is ready. Both profiles can distribute their assets using the Moulinette folder layout. Installing Moulinette Media Search is optional. [Scene Packer authoring steps](wiki/authoring.md#use-scene-packer-with-individual-scenes)

Both profiles include a **Reset settings to default** button for GMs under **Configure Settings → your module**. It appears when the module registers a visible setting (`config: true`) during initialization or setup. Confirming restores the module’s visible world settings and the current user’s personal preferences.

## Build and open the sample

1. Install Node.js 24.14.1 or later in the 24.x line. From the repository directory, run `npm ci` to install dependencies and enable Prettier on staged files before each local commit.
2. Run the build command for your profile. The compendium output is `dist/<module-id>/`. The adventure output is `dist/adventure/<module-id>/`.
3. With Foundry stopped, copy that output folder to `Data/modules/<module-id>/` in your Foundry user data directory. For a development link, copy `foundryconfig.example.json` to `foundryconfig.json`, set the absolute `dataPath` and run `npm run link` or `npm run link -- --profile adventure`. Install one profile at a time because they share the same module ID.
4. Open a test world as GM, enable **Library: Scene Packer** and **Foundry VTT Content Template** in **Manage Modules**, then open **Compendium Packs**.
5. For the adventure profile, open **Adventures → The Last Crossing → Import Adventure**. Open the imported scene **The Lantern Landing** and double-click its map note. It opens the **Last crossing** page of **The Ferryman’s Log**. Re-importing an adventure can replace world documents with matching IDs.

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

With the module ID `atlas-library`, the installed token path is `modules/atlas-library/assets/images/custom/atlas-library/shared/tokens/harbor-guard_TKN.webp`. The actor's JSON belongs in the matching pack, such as `packs-src/actors-pf2e/`. [Media authoring and indexing](wiki/authoring.md#organize-media)

## Which identifier belongs where?

- **Module ID.** Read `id` from `src/module.json`. It identifies the installed module, supplies the collection namespace, names the folder below each `custom/` directory and prefixes each source JSON filename.
- **Media collection.** `shared/` holds files used by any number of scenes or packs. To group another set of media, create a sibling directory beside `shared/`.
- **Pack name.** Read `packs[].name` from the manifest. For example, `scenes-generic` is the pack displayed as **Locations**.
- **Scene ID.** Read `_id` in the scene JSON. The sample scene **The Lantern Landing** has the ID `LsCrossingMap001`.

## Start a new module from this repository

1. **Set the identity.** Edit the ID, title, author, description and repository URLs in `src/module.json`. Use the same module ID for the top-level translation key in `src/lang/en.json`. Set the package name in `package.json`, keep its version aligned with the manifest, then run `npm install --package-lock-only`.
2. **Rename both media roots.** Under both `src/assets/images/custom/` and `src/assets/sounds/custom/`, rename `foundryvtt-module-compendium-template/` to your new module ID. Keep `shared/` for the default collection. If documents already reference media, update their complete paths, including any copies inside Adventure documents. Rebuild and reindex the renamed sources in Moulinette if you use it.
3. **Configure compendiums.** Choose the packs for your module. For each one, match its directory in `packs-src/` to its short ID in `packs[].name`, the directory under `packs/` in `packs[].path`, and the sidebar entry in `packFolders[].packs`. Keep the system suffix aligned with the pack’s `system` field. Set labels and ownership for the GM. If existing documents link to a renamed pack, update their compendium UUIDs, including any copies inside Adventure documents.
4. **Replace the sample content.** Author one top-level Foundry document per source JSON in `packs-src/<pack-name>/`. File names follow `[MODULE ID]-[TYPE]-[SYSTEM ID]-[OTHER].json`. Use `generic` for documents in a pack shared across systems. For the example scene in an `atlas-library` fork, this gives `atlas-library-scene-generic-the-lantern-landing-LsCrossingMap001.json`. Rename the filename prefix when changing the module ID. Preserve an existing document’s `_id`, `_key` and linked IDs when moving it. New documents can be created in Foundry and extracted with `unpack`. [Full filename rules](wiki/authoring.md#name-compendium-json-files)
5. **Verify the result.** Run `npm run check` to test and compile both profiles in fresh directories. The release checks verify the compiled packs declared by your manifest. Import your build into a fresh Foundry world and open the linked media and documents. [Manual checks](wiki/authoring.md#verify-an-installation)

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

## GitHub Actions

| Workflow           | Trigger    | Result                                                                                                                          |
| ------------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Check**          | Manual run | Installs the lockfile with Node from `.nvmrc`, runs the tests, then builds and verifies both profiles in isolation.             |
| **Create Release** | Manual run | Runs the checks, builds the selected commit, verifies the manifest and ZIP, and publishes the release for the selected channel. |

Set `config.foundryReleaseProfile` in `package.json` to `compendium` or `adventure` before starting **Create Release**. The workflow reads the profile from the selected commit. Add a dated section such as `## [14.0.1] - YYYY-MM-DD` with at least one change under `### Added`, `Changed` or another supported category in `CHANGELOG.md`. Use a valid calendar date. The workflow stamps the requested release version and repository URLs into the staged files, preserving the source files.

The **Check release notes in CHANGELOG.md** step runs before dependency installation. If it fails, open the run summary for the expected heading. For a manual release, commit the corrected notes and start a new run from that branch. Retrying the old run uses its original commit.

To verify a workflow package locally, run `npm run release:package -- --tag 14.0.0 --repository OWNER/REPO`, then `npm run verify:package -- --artifacts artifacts --tag 14.0.0 --repository OWNER/REPO`. This produces the manifest, ZIP and release-note sections under `artifacts/`. The standalone `release:prepare` command above is also available for local stable builds. [Check workflow](.github/workflows/check.yml) · [Release workflow](.github/workflows/release.yml)

## Issues

To report a bug or request a feature, visit the project’s [GitHub Issues page](https://github.com/p4535992/foundryvtt-module-compendium-template/issues) and search for similar issues. If you don’t find a match, select **New issue**.

<!-- When creating a module from this template, update the Issues link to point to your own repository. -->

## Project background

The layout, pack compilation, protected development directory and ZIP tooling are adapted from the [base module template](https://github.com/p4535992/foundryvtt-module-template/tree/23c187add894412442e5afb6aa32acfdbd26cb92). The upstream MIT notice is retained in [LICENSE](LICENSE). See the [authoring guide](wiki/authoring.md) for Scene Packer integration and system-specific content.

## License

- **Project license.** [MIT License](LICENSE).
- **libWrapper shim (upstream reference).** If you add the compatibility shim, retain Rui Pinheiro’s [MIT copyright and permission notice](https://github.com/ruipin/fvtt-lib-wrapper/blob/master/shim/LICENSE).
- **Separately installed libWrapper module.** [libWrapper](https://github.com/ruipin/fvtt-lib-wrapper) uses the [GNU Lesser General Public License, version 3](https://github.com/ruipin/fvtt-lib-wrapper/blob/master/LICENSE).
- **Foundry Virtual Tabletop.** The platform’s [End User License Agreement](https://foundryvtt.com/article/license/) includes the Limited License for Package Development.

See **[Third-party notices](THIRD_PARTY_NOTICES.md)** for the upstream license references.
