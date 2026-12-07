# Foundry VTT Compendium and Adventure Template

Use this template to publish a content library or an importable adventure for Foundry VTT 14. Both profiles work with system-neutral content. The included scene, journal and short adventure form a working example you can replace.

| Profile | Build command | Installed content |
| --- | --- | --- |
| Compendium | `npm run build` | **Handouts** and **Locations**. Players can read the handouts. The location pack is GM-facing. This profile loads no module scripts. |
| Adventure | `npm run build:adventure` | The same two packs plus **Adventures**. Foundry can import the example as a group of linked documents and offer it during world creation. |

## Required Foundry module

Both profiles require **Library: Scene Packer** (`scene-packer`, version **2.8.13 or later**). Install it from **Setup → Add-on Modules → Install Module**, then enable it with your content module in the world's **Manage Modules** dialog. The shared requirement is declared in `src/module.json` under `relationships.requires` and is included in both release manifests. [Scene Packer package](https://foundryvtt.com/packages/scene-packer/)

In the adventure profile, the GM can use **Pack Scene** to prepare a scene with linked journals, actors or playlists, and **Asset Report** to check its media paths before distribution. The template registers the adventure module and its journal packs when Scene Packer signals it is ready. Both profiles can distribute their assets using the Moulinette folder layout. Installing Moulinette Media Search is optional. [Scene Packer authoring steps](wiki/authoring.md#use-scene-packer-with-individual-scenes)

## Build and open the sample

1. Install Node.js 24.14.1 or later in the 24.x line. From the repository directory, run `npm ci`.
2. Run the build command for your profile. The compendium output is `dist/<module-id>/`. The adventure output is `dist/adventure/<module-id>/`.
3. With Foundry stopped, copy that output folder to `Data/modules/<module-id>/` in your Foundry user data directory. For a development link, copy `foundryconfig.example.json` to `foundryconfig.json`, set the absolute `dataPath` and run `npm run link` or `npm run link -- --profile adventure`. Install one profile at a time because they share the same module ID.
4. Open a test world as GM, enable **Library: Scene Packer** and **Foundry VTT Content Template** in **Manage Modules**, then open **Compendium Packs**.
5. For the adventure profile, open **Adventures → The Last Crossing → Import Adventure**. Open the imported scene **The Lantern Landing** and double-click its map note. It opens the **Last crossing** page of **The Ferryman’s Log**. Re-importing an adventure can replace world documents with matching IDs.

## Which identifier belongs where?

Values inside angle brackets are placeholders. Read their values from the sources below when creating files, paths or instructions for a derived project.

| Identifier | Source of truth | Example in this repository | Where it is used |
| --- | --- | --- | --- |
| Module ID | `id` in `src/module.json` | `foundryvtt-module-compendium-template` | Foundry installation directory, both Moulinette publisher folders, compendium source filenames |
| Media collection | Directory immediately below the module ID in each `custom/` tree | `shared` | Groups related image or sound files. Choose this name once for content that shares media. |
| Compendium pack name | `packs[].name` in the active manifest | `scenes` | Editable directory `packs-src/scenes/`, compiled pack and compendium references. Its display label is **Locations**. |
| Scene ID | Top-level `_id` in the scene JSON | `LsCrossingMap001` | Identifies **The Lantern Landing**. The scene and its embedded levels each have their own ID. |
| System ID for filenames | The pack’s `system`, then the sole system in `relationships.systems`, otherwise `generic` | `generic` | Second segment of a compendium JSON filename. Use a pack’s actual system ID for system-specific content. |

The author name in `authors[].name` is credit metadata. The module title, sidebar labels and document names are display text. A change to a display label alone does not require renaming a media folder or assigning a new document ID.

## Where to put media

Moulinette's local-media convention has a publisher folder followed by a pack folder. This template fills the publisher slot with the exact **module ID** and calls the media pack a **collection** to distinguish it from a Foundry compendium. The default collection is `shared`. Maps for several scenes can live there together. To add another collection, create a sibling of `shared/` under the same module ID. [Moulinette local media layout](https://github.com/SvenWerlen/moulinette-core/blob/main/docs/README.md#how-to-bring-my-assets-and-let-moulinette-manage-them)

| Path below `src/assets/moulinette/` | Starter categories |
| --- | --- |
| `images/custom/<module-id>/shared/` | `artwork/`, `maps/`, `tiles/`, `tokens/` |
| `sounds/custom/<module-id>/shared/` | `ambience/`, `effects/`, `music/` |

For example, consider a new module with the ID `atlas-library` and a map called `harbor.webp`:

| Context | Path |
| --- | --- |
| File to add to Git | `src/assets/moulinette/images/custom/atlas-library/shared/maps/harbor.webp` |
| File to select for the scene in Foundry | `modules/atlas-library/assets/moulinette/images/custom/atlas-library/shared/maps/harbor.webp` |
| Folder to select as an image source in Moulinette Media Search | `modules/atlas-library/assets/moulinette/images/custom/atlas-library/shared/` |

The module ID appears twice in the installed path. The first occurrence identifies the Foundry package. The second identifies its publisher folder within the Moulinette layout. The build copies the authored path as written. Empty category folders contain `.gitkeep` so they are visible in Git. Release ZIPs include the media you add and omit those placeholders. For sound indexing, repeat the source selection under `sounds/custom/`. [Media authoring and indexing](wiki/authoring.md#organize-media)

## Start a new module from this repository

1. **Set the identity.** Edit the ID, title, author, description and repository URLs in `src/module.json`. Set the package name in `package.json`, keep its version aligned with the manifest, then run `npm install --package-lock-only`.
2. **Rename both media roots.** Under both `images/custom/` and `sounds/custom/`, rename `foundryvtt-module-compendium-template/` to your new module ID. Keep `shared/` for the default collection. If documents already reference media, update their complete paths, including any copies inside Adventure documents. Rebuild and reindex the renamed sources in Moulinette if you use it.
3. **Configure compendiums.** Give each pack a stable name, document type, ownership and output path in `src/module.json`. For adventures also check `profiles/adventure.json`. Its packs are appended to the base packs, and its folder list describes the complete adventure sidebar. Update the pack labels and folder names shown to the GM.
4. **Replace the sample content.** Author one top-level Foundry document per source JSON in `packs-src/<pack-name>/`. File names follow `[MODULE ID]-[SYSTEM ID]-[TYPE]-[OTHER].json`. For the example scene in an `atlas-library` fork, this gives `atlas-library-generic-scene-the-lantern-landing-LsCrossingMap001.json`. Rename the filename prefix when changing the module ID. Preserve an existing document’s `_id`, `_key` and linked IDs when moving it. New documents can be created in Foundry and extracted with `unpack`. [Full filename rules](wiki/authoring.md#name-compendium-json-files)
5. **Verify the result.** Build your chosen profile and run `npm test`. The example-content tests exercise the supplied scene, journal page and map note. Update those expectations when substituting a different adventure. Import your build into a fresh Foundry world and open the linked media and documents. [Manual checks](wiki/authoring.md#verify-an-installation)

## Development commands

| Task | Command |
| --- | --- |
| Build or refresh resources | `npm run build` or `npm run build:adventure` |
| Recompile one pack after editing its source JSON | `npm run pack -- --pack journals --force` |
| Export an edited adventure to source JSON | `npm run unpack -- --profile adventure --pack adventures --force` |
| Run integration tests | `npm test` |
| Prepare installable release assets | `npm run release:prepare` or `npm run release:prepare -- --profile adventure` |

Close the world before running pack commands. A normal build preserves existing development databases. Use `unpack` to bring edits from Foundry back into source before rebuilding the pack with `--force`. Pass `--profile adventure` to target the adventure build's databases.

## Distribute a module

Release preparation compiles committed or working-tree source in a fresh directory. It writes `artifacts/<profile>/<version>/module.json` and `module.zip`, with the identical manifest inside the ZIP. A populated artifact directory is preserved. Move it aside before preparing the same version again.

To distribute your chosen profile, attach both files to a GitHub release tagged with the exact source version (for example `14.0.0`). Give users the stable manifest URL from the generated `module.json`. If you maintain separate products for both profiles, give each its own module ID and release feed.

## Project background

The layout, pack compilation, protected development directory and ZIP tooling are adapted from the [base module template](https://github.com/p4535992/foundryvtt-module-template/tree/23c187add894412442e5afb6aa32acfdbd26cb92). The upstream MIT notice is retained in [LICENSE](LICENSE). See the [authoring guide](wiki/authoring.md) for Scene Packer integration and system-specific content.
