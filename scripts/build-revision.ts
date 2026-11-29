import { createHash } from 'node:crypto';

/** Identical public files must produce the same revision on Windows and Linux. */
export function createBuildRevision(
  swSource: string,
  publicFiles: readonly { path: string; content: Uint8Array }[],
  builtFiles: readonly Uint8Array[]
): string {
  const hash = createHash('sha256').update(swSource);
  const entries = publicFiles.map((file) => ({ ...file, path: file.path.replaceAll('\\', '/') }))
    .sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
  for (const file of entries) {
    hash.update(file.path).update('\0').update(String(file.content.byteLength)).update('\0').update(file.content);
  }
  for (const file of builtFiles) hash.update(String(file.byteLength)).update('\0').update(file);
  return hash.digest('hex').slice(0, 16);
}
