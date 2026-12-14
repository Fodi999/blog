/** Local preview only (`next dev`): a file of the git-ignored `r2/` folder — what the packers (scripts/textures/package.py
    and the others) write before an upload — so a page can be looked at before its files are in the bucket. The local
    server reads the real bucket, where a new texture is absent, and a replaced picture is still the old one, until the
    upload; so a local file comes first. Never answers in the deployed worker. */
export async function devFile(key: string): Promise<Uint8Array<ArrayBuffer> | null> {
  if (process.env.NODE_ENV !== 'development') return null;
  try {
    const fs = await import('node:fs/promises');
    const path = await import('node:path');
    const root = path.resolve(process.cwd(), 'r2');
    const file = path.resolve(root, key);
    if (!file.startsWith(root + path.sep)) return null;
    return new Uint8Array(await fs.readFile(file));
  } catch {
    return null;
  }
}
