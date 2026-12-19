/** @typedef {{dataPath?: string}} FoundryConfig */
/** @typedef {{id: string, title: string, version: string, packs: {name: string, path: string, type: string, system?: string | null}[], relationships?: {systems?: {id: string}[]}}} Manifest */
/** @typedef {Map<string, Buffer>} PackageFiles */
/**
 * @callback DocumentFilename - Choose the source filename for a document extracted from a compendium.
 * @param {{_id: string, name?: string}} doc - Foundry document being extracted.
 * @param {{documentType?: string}} context - Pack metadata used to identify the document type.
 * @returns {string} Filename to use for the extracted document.
 */
/**
 * @callback PackOperation - Compile editable sources into a pack or extract a pack back into editable documents.
 * @param {string} source - Directory containing the input documents or compiled pack.
 * @param {string} destination - Directory to receive the compiled pack or extracted documents.
 * @param {{recursive?: boolean, log?: boolean, clean?: boolean, omitVolatile?: boolean, transformName?: DocumentFilename}} options - Foundry CLI options for this operation.
 * @returns {Promise<unknown>} Resolves when the CLI finishes writing the destination.
 */
/**
 * Input staged for a release.
 * @typedef {{tag: string, repository: string, moduleDirectory: string, artifactDirectory: string, projectRoot?: string}} PackageInput
 */
/**
 * Paths and metadata of the two assets produced by release preparation.
 * @typedef {{manifest: Manifest, manifestPath: string, zipPath: string, fileCount: number, projectRoot: string}} PackageOutput
 */
/**
 * Human-authored notes selected for a release tag.
 * @typedef {{version: string, date: string, body: string}} ChangelogEntry
 */
/**
 * Optional release-specific verification parameters.
 * @typedef {{release?: boolean, tag?: string, repository?: string, projectRoot?: string}} VerifyOptions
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
