/** Check both profiles against clean LevelDB builds without touching an installed copy. */
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { buildContent, getProfile } from "./content.js";
import { readProjectReleaseVersion, verifyModuleDirectory } from "./verify-package.js";

readProjectReleaseVersion();
const stage = await fs.mkdtemp(path.join(os.tmpdir(), "foundry-check-"));
try {
  for (const profile of ["compendium", "adventure"]) {
    const manifest = await getProfile(profile);
    const target = await buildContent({ outRoot: path.join(stage, profile), manifest });
    const result = verifyModuleDirectory(target);
    console.log("Verified " + profile + " profile with " + result.manifest.packs.length + " packs.");
  }
} finally {
  await fs.rm(stage, { recursive: true, force: true });
}
