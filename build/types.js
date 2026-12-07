/** @typedef {{dataPath?: string}} FoundryConfig */
/** @typedef {{id: string, title: string, version: string, packs: {name: string, path: string, type: string}[]}} Manifest */
/** @typedef {Map<string, Buffer>} PackageFiles */
/** @callback PackOperation
 * @param {string} source
 * @param {string} destination
 * @param {Record<string, boolean>} options
 * @returns {Promise<unknown>}
 */
export {};
