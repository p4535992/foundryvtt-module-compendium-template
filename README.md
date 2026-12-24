# Foundry VTT Compendium and Adventure Template

> [!NOTE]
> Please [report any issues or feature requests here](https://github.com/p4535992/foundryvtt-module-compendium-template/issues)!

<!--
Maintainers and AI assistants, keep this README focused on using the module.
Follow wiki/development.md#readme-guidelines for all projects based on this template.
-->

Use this template to publish a content library or an importable adventure for Foundry VTT. Both profiles work with system-neutral content. The included scene, journal and short adventure form a working example you can replace.

[Create a module from this template](wiki/development.md#start-a-new-module-from-this-repository) · [Author compendiums and adventures](wiki/authoring.md)

## Choose a profile

- **Compendium** lets a GM browse packs and import individual entries or a complete native adventure.
- **Adventure** includes the same packs, adds Scene Packer registration and offers a quick-start adventure during world creation.

Install one profile at a time. Both use the same module ID.

## Starter packs

The 19 packs include a sample scene, a journal and an importable adventure.

- **D&D5e and PF2e** each have six empty packs for actors, items, cards, macros, playlists and roll tables.
- **Shared packs** include four empty packs for cards, macros, playlists and roll tables, plus the three examples. You can use them across game systems.

## Installation

1. Install **[Library: Scene Packer](https://foundryvtt.com/packages/scene-packer/)** version **2.8.13 or later** from **Setup → Add-on Modules → Install Module**. Both profiles require it.
2. In the same window, paste the link to your chosen release’s `module.json` into **Manifest URL** and select **Install**.
3. Open a test world as GM. Under **Manage Modules**, enable **Library: Scene Packer** and **Foundry VTT Content Template**.

## Try the sample adventure

**Re-importing an adventure can replace world documents with matching IDs.** Use a test world when trying the sample.

With the adventure profile installed, open **Compendium Packs** and select **Adventures → The Last Crossing → Import Adventure**. Open **The Lantern Landing** and double-click its map note. It should open the **Last crossing** page of **The Ferryman’s Log**.

Use **Pack Scene** to prepare a scene with linked journals, actors or playlists. **Asset Report** checks its media paths. [Moulinette Media Search](wiki/authoring.md#organize-media) is optional.

## Settings

If the module exposes settings, GMs can choose **Configure Settings → your module → Reset settings to default**. Confirming restores the module’s visible world settings and the current user’s personal preferences.

## Issues

To report a bug or request a feature, visit the project’s [GitHub Issues page](https://github.com/p4535992/foundryvtt-module-compendium-template/issues) and search for similar issues. If you don’t find a match, select **New issue**.

## Project background

This project is based on the [base module template](https://github.com/p4535992/foundryvtt-module-template/tree/23c187add894412442e5afb6aa32acfdbd26cb92). The upstream MIT notice is retained in [LICENSE](LICENSE).

## License

- **Project license.** [MIT License](LICENSE).
- **libWrapper shim (upstream reference).** If you add the compatibility shim, retain Rui Pinheiro’s [MIT copyright and permission notice](https://github.com/ruipin/fvtt-lib-wrapper/blob/master/shim/LICENSE).
- **Separately installed libWrapper module.** [libWrapper](https://github.com/ruipin/fvtt-lib-wrapper) uses the [GNU Lesser General Public License, version 3](https://github.com/ruipin/fvtt-lib-wrapper/blob/master/LICENSE).
- **Foundry Virtual Tabletop.** The platform’s [End User License Agreement](https://foundryvtt.com/article/license/) includes the Limited License for Package Development.

See **[Third-party notices](THIRD_PARTY_NOTICES.md)** for the upstream license references.
