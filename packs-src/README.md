# Editable compendium packs

Each directory below is paired with an entry in `src/module.json`. Both build profiles compile every declared pack. Empty packs contain a tracked `.gitkeep` and compile to usable LevelDB databases. A folder name is the pack's machine name. Its sidebar label can be changed independently.

| Source folder | Foundry type | System | Starter contents or intended use |
| --- | --- | --- | --- |
| `actors-dnd5e/` | Actor | dnd5e | Empty. Add characters, NPCs or monsters exported from D&D5e. |
| `actors-pf2e/` | Actor | pf2e | Empty. Add characters, NPCs or hazards exported from PF2e. |
| `items-dnd5e/` | Item | dnd5e | Empty. Add equipment, spells or class features. |
| `items-pf2e/` | Item | pf2e | Empty. Add equipment, spells, actions or feats. |
| `cards/` | Cards | Any | Empty. Add decks, hands or piles. |
| `macros/` | Macro | Any | Empty. Add chat or script macros appropriate to your module. |
| `playlists/` | Playlist | Any | Empty. Add playlists and their sound entries. Put the audio in the module's sound asset tree. |
| `tables/` | RollTable | Any | Empty. Add encounter, discovery or treasure tables. |
| `journals/` | JournalEntry | Any | An example handout with a text page. |
| `scenes/` | Scene | Any | An example landing with one scene level. |
| `adventures/` | Adventure | Any | An example adventure with a journal, scene and linked map note. |

## Rename and fill a pack

For example, to turn the D&D5e Item starter into a spell library before publication:

1. Rename `packs-src/items-dnd5e/` to `packs-src/spells/`. In `src/module.json`, change that pack's `name` to `spells`, its `label` to `Spells`, and its `path` to `packs/spells`. Keep `type: "Item"` and `system: "dnd5e"`. Change the corresponding name in `packFolders[].packs`.
2. Run `npm run build` and install or link the build. Open a D&D5e authoring world, unlock **Spells** as GM and export a spell into it.
3. Close the world. For a linked installation, run `npm run unpack -- --pack spells --force` to save the edited database as JSON. For a copied installation, first copy its edited database back into the matching development output. Add `--profile adventure` if you used the adventure build.
4. Save the JSON in version control. To compile a pack after editing its source, run `npm run pack -- --pack spells --force` with the world closed. If the kit spans both systems, give each system-specific pack its own name and directory.

To create another pack, copy the folder and manifest entry, choose a unique name and path, and add its name to a sidebar folder. To omit a starter, remove the entry, its sidebar reference and its source folder. After publication, keep pack names and document IDs stable so existing compendium UUIDs resolve. [JSON naming and authoring guide](../wiki/authoring.md#name-compendium-json-files)
