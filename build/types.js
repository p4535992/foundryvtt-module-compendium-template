/** @typedef {{dataPath?: string}} FoundryConfig */
/** @typedef {{id: string, title: string, version: string, packs: {name: string, path: string, type: string, system?: string | null}[], relationships?: {systems?: {id: string}[]}}} Manifest */
/** @typedef {Map<string, Buffer>} PackageFiles */
/** @typedef {(doc: {_id: string, name?: string}, context: {documentType?: string}) => string} DocumentFilename */
/** @callback PackOperation
 * @param {string} source
 * @param {string} destination
 * @param {{recursive?: boolean, log?: boolean, clean?: boolean, omitVolatile?: boolean, transformName?: DocumentFilename}} options
 * @returns {Promise<unknown>}
 */
export {};
