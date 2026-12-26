import { mkdtemp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { expect, test } from "vitest";
import { flattenExport } from "./flatten-export.mjs";

test("gives nested preload files the dotted names the browser asks for", async () => {
  const out = await mkdtemp(path.join(os.tmpdir(), "export-"));
  const nested = path.join(out, "courses", "__next.courses", "$d$course");
  await mkdir(nested, { recursive: true });
  await writeFile(path.join(nested, "__PAGE__.txt"), "page");
  await writeFile(path.join(out, "courses", "__next._tree.txt"), "tree");

  await flattenExport(out);

  expect((await readdir(path.join(out, "courses"))).sort()).toEqual([
    "__next._tree.txt",
    "__next.courses.$d$course.__PAGE__.txt",
  ]);
  expect(await readFile(path.join(out, "courses", "__next.courses.$d$course.__PAGE__.txt"), "utf8")).toBe("page");
});
