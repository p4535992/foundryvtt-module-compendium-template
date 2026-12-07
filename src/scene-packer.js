// Foundry serves this entry point from modules/<module-id>/, including behind a route prefix.
const moduleId = new URL(".", import.meta.url).pathname.split("/").filter(Boolean).at(-1);

Hooks.once("scenePackerReady", (scenePacker) => {
  const module = game.modules.get(moduleId);
  if (!module?.active || !game.user.isGM) return;

  const journalPacks = Array.from(module.packs.values())
    .filter((pack) => pack.type === "JournalEntry")
    .map((pack) => `${module.id}.${pack.name}`);
  scenePacker.Initialise({
    moduleName: module.id,
    adventureName: module.title,
    journalPacks,
    allowImportPrompts: false,
  });
});
