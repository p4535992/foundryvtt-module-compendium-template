# Foundry VTT Compendium and Adventure Template

Publish a collection of handouts and locations, or a ready-to-import adventure. Both starters target Foundry VTT 14 and include original, system-neutral content from *The Lantern Crossing*. Choose one profile for your module.

| Profile | Build command | What the GM gets |
| --- | --- | --- |
| Compendium | `npm run build` | Two packs, **Crossing Handouts** and **Crossing Locations**. Players can read the handouts. The location pack is GM-facing. The module loads no scripts. |
| Adventure | `npm run build:adventure` | Both reference packs plus **The Last Crossing**, a native Adventure containing a journal, a scene and a map note linked to the journal page. Foundry can also offer it when creating a world. Scene Packer is optional. |

## Build and open the sample

1. Install Node.js 24.14.1 or later in the 24.x line. From the repository directory, run `npm ci`.
2. Run the build command for your profile. The compendium output is `dist/<id>/`. The adventure output is `dist/adventure/<id>/`.
3. With Foundry stopped, copy that output folder into your Foundry user data directory under `Data/modules/<id>/`. For repeated development, copy `foundryconfig.example.json` to `foundryconfig.json`, set the absolute `dataPath`, and use `npm run link` or `npm run link -- --profile adventure`. The link command preserves existing installations. Both profiles use the same module ID, so install one at a time.
4. Start Foundry, open a test world as GM and enable **The Lantern Crossing** under **Manage Modules**. Open the **Compendium Packs** sidebar.
5. For the adventure, open **The Lantern Crossing Adventures → The Last Crossing → Import Adventure**. Open **The Lantern Landing** in the world and double-click its map note to read **Last crossing** in **The Ferryman’s Log**. The map is a blank grid for placing your own art.

Foundry can replace documents with matching IDs when an adventure is imported again. The separate reference packs let a GM take individual entries without importing the adventure.

## Make your own module

- Edit `src/module.json` to set the module ID, title, author, description, GitHub repository URL and README URL. Rename the pack labels and folder names. In `package.json`, set the package name and matching version, then run `npm install --package-lock-only`.
- For adventure projects, also edit `profiles/adventure.json`. Its packs are appended to the base packs. Its folder list describes the complete adventure sidebar. The Scene Packer entry point derives the module ID and journal pack names at runtime.
- Keep one Foundry document type per pack. Editable JSON lives in `packs-src/<pack-name>/`. Each manifest pack points to the compiled LevelDB directory `packs/<pack-name>`. Name source files `[MODULE ID]-[SYSTEM ID]-[TYPE]-[OTHER].json`. For example, the system segment is `dnd5e` for a D&D5e pack and `generic` for the system-neutral starter packs. See [compendium JSON filenames](wiki/authoring.md#name-compendium-json-files).
- Place media under `src/assets/moulinette/images/custom/<publisher>/<pack>/` or `src/assets/moulinette/sounds/custom/<publisher>/<pack>/`. The starter uses `p4535992/lantern-crossing` for both. See [folder examples and local indexing](wiki/authoring.md#organize-media).
- Keep general journals and scenes system-neutral. For actors or items, select a system and author them inside that system. The [authoring guide](wiki/authoring.md) includes a manifest example and the pack round trip.

## Development commands

| Task | Command |
| --- | --- |
| Build or refresh resources | `npm run build` or `npm run build:adventure` |
| Recompile one pack after editing its source JSON | `npm run pack -- --pack journals --force` |
| Export an edited adventure to source JSON | `npm run unpack -- --profile adventure --pack adventures --force` |
| Run integration tests | `npm test` |
| Prepare installable release assets | `npm run release:prepare` or `npm run release:prepare -- --profile adventure` |

Close the world before running pack commands. A normal build preserves existing development databases. Use `unpack` to bring edits from Foundry back into source before rebuilding a pack with `--force`. Pass `--profile adventure` to target the adventure build's databases.

## Distribute a module

Release preparation compiles committed or working-tree source in a fresh directory. It writes `artifacts/<profile>/<version>/module.json` and `module.zip`, with the identical manifest inside the ZIP. A populated artifact directory is preserved. Move it aside before preparing the same version again.

To distribute your chosen profile, attach both files to a GitHub release tagged with the exact source version (for example `14.0.0`). Give users the stable manifest URL from the generated `module.json`. If you maintain separate products for both profiles, give each its own module ID and release feed.

## Project background

The layout, pack compilation, protected development directory and ZIP tooling are adapted from the [base module template](https://github.com/p4535992/foundryvtt-module-template/tree/23c187add894412442e5afb6aa32acfdbd26cb92). The upstream MIT notice is retained in [LICENSE](LICENSE). See the [authoring guide](wiki/authoring.md) for Scene Packer integration, system-specific examples and a Foundry smoke test.
