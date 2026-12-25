# Editable compendium packs

Start with the directory for the game system and document type you want to author. Both build profiles use the catalog in `src/module.json`.

## Choose a pack

The directory name is the pack ID, `<collection>-<system-id>`. Open `cards-dnd5e/` to add a D&D5e deck or `cards-generic/` for a deck shared across systems. Foundry combines the module ID and pack ID in the collection key, for example `atlas-library.cards-generic`. Every empty directory has a tracked `.gitkeep` and builds into a usable empty database.

| Collection | Foundry document type | Available suffix | What belongs here |
| --- | --- | --- | --- |
| `actors` | Actor | `dnd5e`, `pf2e` | Characters, NPCs and creatures exported from the matching system. |
| `items` | Item | `dnd5e`, `pf2e` | Equipment, spells, features or actions supported by that system. |
| `cards` | Cards | `generic`, `dnd5e`, `pf2e` | Decks, hands and piles. |
| `macros` | Macro | `generic`, `dnd5e`, `pf2e` | Chat or script macros. Use the shared pack for macros that work across systems. |
| `playlists` | Playlist | `generic`, `dnd5e`, `pf2e` | Playlists and sound entries. Keep the audio files under `src/assets/sounds/shared/` or another named collection. |
| `tables` | RollTable | `generic`, `dnd5e`, `pf2e` | Encounter, discovery or treasure tables. |
| `journals` | JournalEntry | `generic` | Example handout with a text page. |
| `scenes` | Scene | `generic` | Example landing with one scene level. |
| `adventures` | Adventure | `generic` | Importable example with a journal, scene and linked map note. |

For a system-specific pack, set `packs[].system` to the actual system ID. For content shared across systems, use the `-generic` suffix and omit the pack’s `system` field. Source **document** filenames follow `[MODULE ID]-[TYPE]-[SYSTEM ID]-[OTHER].json`. [Document naming rules](../wiki/authoring.md#name-compendium-json-files)

## Rename and fill a pack

To specialize the D&D5e Item pack for spells, use the following steps.

1. Rename `packs-src/items-dnd5e/` to `packs-src/spells-dnd5e/`.
2. In `src/module.json`, change the pack’s `name` to `spells-dnd5e`, its `path` to `packs/spells-dnd5e`, and its `label` to `Spells`. Keep `type` as `Item` and `system` as `dnd5e`. Update the same name in `packFolders[].packs`.
3. Run `npm run build` and install or link the build. Open a D&D5e authoring world as GM, unlock **Spells** and export a spell into it.
4. Close the world. For a linked installation, run `npm run unpack -- --pack spells-dnd5e --force` to save the edited database as JSON. For a copied installation, first copy its edited pack database back into the matching development output. Add `--profile adventure` if you used the adventure build.
5. Save the JSON in version control. To compile subsequent source edits, close the world and run `npm run pack -- --pack spells-dnd5e --force`.

To add a pack, copy its directory and manifest entry, choose a unique name, update the path and add its name to a sidebar folder. To omit one, remove its directory, manifest entry and sidebar reference together. Renaming a published pack changes the compendium UUID of every entry in it. If you are upgrading a fork with module-prefixed pack IDs, export any local pack edits with the old version first. Move that source into the matching short directory and rebuild. In existing compendium UUIDs, change the pack segment to the short ID and preserve the module namespace, document type and document ID.
