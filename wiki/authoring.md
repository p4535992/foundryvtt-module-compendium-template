# Authoring compendiums and adventures

## Choose how the GM will use the content

Use the compendium profile for independent handouts, locations, tables, items or actors. A GM can browse a pack and import individual entries. Use the adventure profile when several documents belong together. Its Adventure document keeps the scene, journal and page IDs together so the GM can import them in one operation.

The standalone sample scene is an empty landing that can be reused in any world. The native adventure contains its own snapshot of the landing with a journal link and map note. Updating a reference pack does not edit that snapshot. Rebuild the adventure when changing its contents.

The catalog in `src/module.json` is shared by both profiles. Empty Actor and Item packs are provided separately for D&D5e and PF2e. [Pack inventory and customization](../packs-src/README.md)

## Author a pack in Foundry

1. Give the pack a stable name, label, document type, ownership and `packs/<name>` path in the manifest. Add its name to a sidebar folder and create the matching `packs-src/<name>/` directory. Keep an empty directory in Git with a `.gitkeep` file if the pack has no entries yet.
2. Build the module, install or link the matching profile, then open a disposable authoring world as GM. Unlock the module pack from its context menu and create or export documents into it.
3. Close the world so Foundry releases the database lock. Run `npm run unpack -- --pack <name> --force`. Add `--profile adventure` for the adventure profile. Check the resulting JSON changes before saving them in Git. For a copied installation, first copy the edited pack directories from the stopped installation back to the matching development output.
4. To compile edited JSON, run `npm run pack -- --pack <name> --force`. Packing replaces the selected development pack from source. Unpacking replaces its source from the development pack. Omitting `--pack` processes every pack in the selected profile.
5. Preserve each exported `_id` and `_key`, including keys on embedded pages, levels and results. The official CLI uses these keys to write LevelDB records. Use the extracted format as the starting point for your own documents.

### Name compendium JSON files

Use `[MODULE ID]-[SYSTEM ID]-[TYPE]-[OTHER].json` for each top-level document in `packs-src/<pack-name>/`. The bracketed terms are placeholders.

| Component | How to fill it |
| --- | --- |
| `MODULE ID` | Use the exact `id` from `src/module.json`, including its hyphens. |
| `SYSTEM ID` | Use the pack’s `system` ID, such as `dnd5e` or `pf2e`. A pack without this field inherits the sole ID in `relationships.systems`. If the module declares zero or multiple systems, an unassigned pack uses `generic`. |
| `TYPE` | Use the Foundry document type in lowercase kebab case. For example, `Scene` becomes `scene`, `JournalEntry` becomes `journal-entry`, and `RollTable` becomes `roll-table`. |
| `OTHER` | Use the document title in lowercase kebab case followed by its stable Foundry `_id`. Two scenes called “The Lantern Landing” can then coexist. |

The starter scene is `foundryvtt-module-compendium-template-generic-scene-the-lantern-landing-LsCrossingMap001.json`. For a PF2e pack in a module called `marsh-library`, the same scene exports as `marsh-library-pf2e-scene-the-lantern-landing-LsCrossingMap001.json`. Both profiles apply this convention on `npm run unpack`. A renamed document gets a new filename on export and keeps its ID. A title without an ASCII slug uses `document`. Existing source filenames still compile. Foundry references use the module ID, pack name and document ID, so keep those identifiers stable after publication.

### Select a game system for mechanical content

D&D5e separates actors such as monsters from items. PF2e also separates packs by document type and groups content by purpose or publication. Both identify the owning system on mechanical packs. Follow that pattern when adding a bestiary or equipment pack. An example entry for `src/module.json` is:

```json
{
  "name": "creatures",
  "label": "Crossing Creatures",
  "path": "packs/creatures",
  "type": "Actor",
  "system": "dnd5e",
  "ownership": { "PLAYER": "NONE", "ASSISTANT": "OWNER" }
}
```

For a module designed exclusively for D&D5e, set `relationships.systems` to `[{ "id": "dnd5e", "type": "system" }]` in the base manifest and keep the Scene Packer entry in `relationships.requires`. For a PF2e product use `pf2e` and export actors or items created in a PF2e world. Subtypes and system data differ.

[D&D5e system manifest](https://github.com/foundryvtt/dnd5e/blob/6.2.x/system.json) · [PF2e system manifest](https://github.com/foundryvtt/pf2e/blob/v14-dev/system.pf2e.json)

## Import content into a pack

In your authoring world, select an unlocked module pack that matches the document type you want to import. Import content you have permission to distribute, then open the entries in Foundry to check their data, links and media. Close the world and run `npm run unpack -- --pack <name> --force` to save the edited pack as source JSON. Add `--profile adventure` if you are working with the adventure build.

## Organize media

Under each media family, `custom/<module-id>/<collection>/` follows Moulinette's publisher/pack layout. Use the exact `id` in `src/module.json` in the publisher slot. The default collection, `shared`, can serve many scenes, journals and compendiums. A scene's Foundry ID comes from its own top-level `_id`. [Moulinette local media layout](https://github.com/SvenWerlen/moulinette-core/blob/main/docs/README.md#how-to-bring-my-assets-and-let-moulinette-manage-them)

| Starter directory under `src/assets/moulinette/` | Category folders |
| --- | --- |
| `images/custom/foundryvtt-module-compendium-template/shared/` | `artwork/`, `maps/`, `tiles/`, `tokens/` |
| `sounds/custom/foundryvtt-module-compendium-template/shared/` | `ambience/`, `effects/`, `music/` |

For a fork, rename the module-ID directory under both media families before authoring assets. Place a recording such as `ferry-bell.ogg` in `sounds/custom/<module-id>/shared/effects/`. Build and select `modules/<module-id>/assets/moulinette/sounds/custom/<module-id>/shared/effects/ferry-bell.ogg` in Foundry. Empty categories contain `.gitkeep` files for Git. Both profiles preserve media paths in the installable builds. [Identifier and path examples](../README.md#which-identifier-belongs-where)

To browse the installed media in **Moulinette Media Search**, open the local collection configuration, add each installed collection folder as a source, give each source a display name, and run the index. [Media Search local source configuration](https://github.com/Moulinette-Craft/moulinette-foundryvtt-module/blob/main/src/ts/collections/config/collection-local-index-config-source.ts)

## Build a native adventure

1. Build and install the adventure profile. Put any maps, portraits or audio in `src/assets/`, rebuild and use the installed module asset paths in the authoring world.
2. Create and link the world documents. In the unlocked Adventure pack, select **Create Adventure**. Set the title and description, add the intended world documents in **Contents**, then select **Build Adventure**.
3. To edit an existing adventure, use **Rebuild Adventure** in the original authoring world. Review additions and removals. Documents missing from that world can be removed from the rebuilt adventure.
4. Close the world and extract the pack with `npm run unpack -- --profile adventure --pack adventures --force`. Rebuild a release from source and try importing it into a fresh world.
5. The adventure profile declares `quickstart: {}`. Foundry 14 can list the available adventures at world creation. For system-specific alternatives, map each supported system to its own Adventure UUID under `quickstart.adventures`.

[Foundry Adventure documents](https://foundryvtt.com/article/adventure/) · [Foundry content packaging](https://foundryvtt.com/article/packaging-guide/)

## Use Scene Packer with individual scenes

Both profiles require **Library: Scene Packer** version **2.8.13 or later**. Install it in Foundry and enable it in the authoring world and the destination world. Use the adventure profile for the scene-packing steps below. Its integration registers on the GM-only `scenePackerReady` hook, supplies the module ID, title and journal pack names to `ScenePacker.Initialise`, and disables the automatic import prompt.

1. In the authoring world, prepare a scene with its linked documents. Export those documents to the module's packs. When adding actors, use the matching system-specific Actor starter or declare another Actor pack for that system.
2. Enable the scene context menu in Scene Packer's settings, then use its **Pack Scene** action for the world scene and select your module when prompted. Export the packed scene to the module's Scene pack, keeping its ID and Scene Packer flags. Consult the library's bundled journals for the detailed authoring steps in your installed version.
3. Run Scene Packer's **Asset Report** on the scene. Resolve world-only paths before exporting. Close the world and unpack the edited module packs to JSON.
4. In a separate world with Scene Packer enabled, import the packed scene from its pack and run the unpack action if prompted. Check actual journal pins, token-to-actor links and audio. To use the native sample, import **The Last Crossing** from the Adventure pack instead.

[Scene Packer](https://github.com/League-of-Foundry-Developers/scene-packer) · [Upstream integration example](https://github.com/sneat/example-scene-packer/blob/main/module/init.js)

## Verify an installation

| In a fresh Foundry 14 world | Expected result |
| --- | --- |
| Compendium profile, Scene Packer enabled | Open the shared packs and those assigned to the active system. Check an empty starter, read the handout as a player and import the standalone scene as GM. |
| Adventure profile, Scene Packer enabled | The native importer creates the journal and scene. The map note opens the correct journal page. |
| Adventure profile, GM registration | As GM, inspect `ScenePacker.instances["foundryvtt-module-compendium-template"]` in the console, substituting your module ID after renaming. The registered instance is present. |
| Published module | Install from the generated manifest in a clean Foundry data directory. Verify the intended packs, links, media and player access. |

The automated tests compile and extract real LevelDB packs, read the release archives and exercise hook registration with a simulated GM. The table covers checks that require the Foundry client.
