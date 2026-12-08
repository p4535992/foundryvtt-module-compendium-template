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
/**
 * Input staged for a release.
 * @typedef {{tag: string, repository: string, moduleDirectory: string, artifactDirectory: string}} PackageInput
 */
/**
 * Paths and metadata of the two assets produced by release preparation.
 * @typedef {{manifest: Manifest, manifestPath: string, zipPath: string, fileCount: number}} PackageOutput
 */
/**
 * Human-authored notes selected for a release tag.
 * @typedef {{version: string, date: string, body: string}} ChangelogEntry
 */
/**
 * Optional release-specific verification parameters.
 * @typedef {{release?: boolean, tag?: string, repository?: string}} VerifyOptions
 */
/**
 * Outcome of directory or archive verification.
 * @typedef {{manifest: Manifest, fileCount: number, changelog?: ChangelogEntry | null}} Verification
 */
/**
 * Identity and channel of a publication.
 * @typedef {{tag: string, version: string, channel: string, prerelease: boolean, commit: string}} ReleaseRequest
 */
/**
 * A release asset on the remote service.
 * @typedef {{name: string, id: number, size: number, state: string, digest?: string}} RemoteAsset
 */
/**
 * Prepared bytes and digest for a release asset.
 * @typedef {{name: string, bytes: Buffer, digest: string, contentType: string}} LocalAsset
 */
/**
 * Fields inspected when resuming publication.
 * @typedef {{id: number, tag_name: string, draft: boolean, prerelease: boolean, body: string, target_commitish: string}} RemoteRelease
 */
/**
 * API client used by the publication commands.
 * @typedef {ReturnType<typeof import("./publish-release.js").createGitHubApi>} ReleaseClient
 */

export {};
