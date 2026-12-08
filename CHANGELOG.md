# Changelog

## [Unreleased]

### Changed

- Source JSON filenames now put the Foundry document type before the system ID. Shared packs use `generic` in the system position.
- Moved the image and sound trees directly under `src/assets/`. The README shows the paths for a sample module.
- Prefixed all starter pack names with the module ID and suffixed them with the system ID or `generic`. D&D5e and PF2e now each have six empty starter packs.

## [14.0.0] - 2026-12-08

### Added

- Compendium and adventure profiles for Foundry VTT 14 with editable pack sources, linked sample documents and Scene Packer integration.
- System-specific Actor and Item starter packs for D&D5e and PF2e, and shared card, macro, playlist and roll-table packs.
- GitHub Actions for checking both profiles and publishing verified module packages.
