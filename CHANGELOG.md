# Changelog

## [Unreleased]

## [14.1.4] - 2026-12-19

### Fixed

- Package only runtime files from `src/` and compiled packs. Keep the wiki, tests and repository documents out of the module ZIP.

## [14.1.3] - 2026-12-18

### Added

- GMs can restore the module’s visible settings to their registered defaults from Configure Settings after confirming the reset.

### Changed

- The check and release workflows use Node.js 24.24.0 and npm 11.21.3 for reproducible installs from the committed lockfile.

## [14.1.2] - 2026-12-08

### Added

- The release workflow checks the requested changelog entry before installing dependencies and shows how to fix invalid or missing notes in the run summary.
- Empty system-neutral packs for card decks, macros, playlists and roll tables in both profiles.

### Changed

- Source JSON filenames now put the Foundry document type before the system ID. Shared packs use `generic` in the system position.
- Moved the image and sound trees directly under `src/assets/`. The README shows the paths for a sample module.
- Starter pack IDs now use `<collection>-<system-id>`, with `generic` for shared content. Foundry supplies the module namespace. D&D5e and PF2e now each have six empty starter packs.

## [14.0.0] - 2026-12-08

### Added

- Compendium and adventure profiles for Foundry VTT 14 with editable pack sources, linked sample documents and Scene Packer integration.
- System-specific Actor and Item starter packs for D&D5e and PF2e, and shared card, macro, playlist and roll-table packs.
- GitHub Actions for checking both profiles and publishing verified module packages.
