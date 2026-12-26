// Next.js on Windows writes its page preload files into folders ("__next.a/b.txt"),
// but the browser asks for "__next.a.b.txt". Elsewhere there is nothing to do.
import { readdir, rename, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export async function flattenExport(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const folder = path.join(directory, entry.name);
    if (!entry.name.startsWith("__next.")) {
      await flattenExport(folder);
      continue;
    }
    for (const item of await readdir(folder, { withFileTypes: true, recursive: true })) {
      if (!item.isFile()) continue;
      const file = path.join(item.parentPath, item.name);
      await rename(file, path.join(directory, path.relative(directory, file).split(path.sep).join(".")));
    }
    await rm(folder, { recursive: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await flattenExport(path.resolve(process.argv[1], "../../out"));
}
