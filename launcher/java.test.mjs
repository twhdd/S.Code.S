// The PC's JDK as the Java toolchain. No JDK is needed: these tests lay out folders and never run a Java program.
import { mkdir, mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test } from "vitest";
import { createJava, isJdkRoot, majorOf, parseDiagnostics, parseRelease } from "./java.mjs";
import { createNative } from "./native.mjs";

let workspace;
let home;

/** A folder laid out as a JDK. `release` is what a JDK 9 or later writes at its root. Nothing here is run. */
async function jdk(name, version) {
  const folder = path.join(workspace, name);
  await mkdir(path.join(folder, "bin"), { recursive: true });
  await mkdir(path.join(folder, "lib"), { recursive: true });
  await writeFile(path.join(folder, "bin", "javac.exe"), "");
  await writeFile(path.join(folder, "bin", "java.exe"), "");
  if (version) await writeFile(path.join(folder, "release"), `IMPLEMENTOR="Eclipse Adoptium"\nJAVA_VERSION="${version}"\n`);
  return folder;
}

/** A runtime only: java.exe and no javac, as the Java 8 on this PC is. */
async function jre(name) {
  const folder = path.join(workspace, name);
  await mkdir(path.join(folder, "bin"), { recursive: true });
  await mkdir(path.join(folder, "lib"), { recursive: true });
  await writeFile(path.join(folder, "bin", "java.exe"), "");
  return folder;
}

beforeAll(async () => {
  workspace = await realpath(await mkdtemp(path.join(tmpdir(), "scs-java-test-")));
  home = path.join(workspace, "home");
  await mkdir(home);
}, 60_000);

afterAll(async () => {
  if (workspace) await rm(workspace, { recursive: true, force: true, maxRetries: 5 });
});

describe("reading a JDK's version", () => {
  test("takes JAVA_VERSION from the release file", () => {
    expect(parseRelease('IMPLEMENTOR="Eclipse Adoptium"\nJAVA_VERSION="25.0.5"\n')).toBe("25.0.5");
    expect(parseRelease('IMPLEMENTOR="x"\n')).toBeNull();
  });

  test("reads the major version, including Java 8's 1.x form and early-access builds", () => {
    expect(majorOf("25.0.5")).toBe(25);
    expect(majorOf("17.0.2")).toBe(17);
    expect(majorOf("1.8.0_301")).toBe(8);
    expect(majorOf("26-ea")).toBe(26);
    expect(majorOf("none")).toBeNull();
  });
});

describe("reading javac's messages", () => {
  test("turns javac's messages for the learner's file into diagnostics, and ignores the rest", () => {
    const text = [
      "Main.java:3: error: ';' expected",
      "        int x = 1",
      "                 ^",
      "Main.java:7: warning: [removal] Thread.stop() is deprecated",
      "1 error",
    ].join("\r\n");

    expect(parseDiagnostics(text)).toEqual([
      { file: "Main.java", line: 3, severity: "error", message: "';' expected" },
      { file: "Main.java", line: 7, severity: "warning", message: "[removal] Thread.stop() is deprecated" },
    ]);
  });
});

describe("what the sandbox may read", () => {
  test("accepts a JDK's own folder", async () => {
    const folder = await jdk("good", "25.0.5");

    expect(isJdkRoot(folder, home)).toBe(true);
  });

  test("refuses a runtime with no javac, a drive root, the home folder and a network folder", async () => {
    expect(isJdkRoot(await jre("runtime"), home)).toBe(false);
    expect(isJdkRoot(path.parse(workspace).root, home)).toBe(false);
    expect(isJdkRoot(home, home)).toBe(false);
    expect(isJdkRoot("\\\\localhost\\c$\\Program Files\\Java", home)).toBe(false);
  });

  test("refuses a folder that holds the home folder", async () => {
    const outer = await jdk("outer", "25.0.5");
    const homeInside = path.join(outer, "lib", "home");

    expect(isJdkRoot(outer, homeInside)).toBe(false);
  });
});

describe("finding a JDK", () => {
  test("finds a JDK with its version and the folder the sandbox would read, and needs the learner to agree", async () => {
    const folder = await jdk("found", "25.0.5");

    await expect(createJava({ folders: [folder], home }).detect()).resolves.toEqual({
      found: true,
      version: "25.0.5",
      path: path.join(folder, "bin", "javac.exe"),
      folder,
      needsAgreement: true,
    });
  });

  test("skips a runtime and takes the JDK after it", async () => {
    const runtime = await jre("only-runtime");
    const folder = await jdk("after-runtime", "21.0.4");

    await expect(createJava({ folders: [runtime, folder], home }).detect()).resolves.toMatchObject({ found: true, folder });
  });

  test("says a JDK is missing, not a runtime", async () => {
    const info = await createJava({ folders: [await jre("runtime-only")], home }).detect();

    expect(info.found).toBe(false);
    expect(info.reason).toMatch(/JDK/);
  });

  test("refuses a JDK older than 17, and says which version it found", async () => {
    const info = await createJava({ folders: [await jdk("old", "11.0.20")], home }).detect();

    expect(info.found).toBe(false);
    expect(info.reason).toContain("11.0.20");
    expect(info.reason).toContain("17");
  });

  test("refuses a JDK whose version cannot be read", async () => {
    const info = await createJava({ folders: [await jdk("no-release", null)], home }).detect();

    expect(info.found).toBe(false);
    expect(info.reason).toMatch(/version/);
  });

  test("refuses a JDK inside the home folder", async () => {
    const inside = await jdk(path.join("home", "Tools", "jdk"), "25.0.5");

    const info = await createJava({ folders: [inside], home }).detect();

    expect(info.found).toBe(false);
    expect(info.reason).toMatch(/not a folder S\.Code\.S will read/);
  });
});

describe("looking again for a JDK installed after the app started", () => {
  const KEYS = ["JAVA_HOME", "ProgramFiles", "PATH"];
  let saved;

  beforeEach(() => {
    saved = Object.fromEntries(KEYS.map((key) => [key, process.env[key]]));
    // Nothing from this PC: an empty Program Files and PATH, and no JAVA_HOME.
    process.env.ProgramFiles = path.join(workspace, "no-programs");
    process.env.PATH = "";
    delete process.env.JAVA_HOME;
  });

  afterEach(() => {
    for (const key of KEYS) {
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
    }
  });

  test("finds a JDK that appears later, and allows the folder the page showed first", async () => {
    const java = createJava({ home });
    expect((await java.detect()).found).toBe(false);

    const shown = await jdk("shown", "25.0.5");
    process.env.JAVA_HOME = shown;
    await expect(java.detect()).resolves.toMatchObject({ found: true, folder: shown });

    // Another JDK appears before the learner clicks Allow: the one shown must be the one allowed.
    process.env.JAVA_HOME = await jdk("later", "21.0.4");
    await java.allow();

    expect(java.compile(path.join(workspace, "work-shown")).read).toEqual([shown]);
  });
});

describe("reading the JDK folder only after the learner agrees", () => {
  test("compile and run refuse until allow, and refuse again after forget", async () => {
    const folder = await jdk("agree", "25.0.5");
    const java = createJava({ folders: [folder], home });
    const work = path.join(workspace, "work-agree");

    expect(() => java.compile(work)).toThrow(/agree/);
    expect(() => java.run(work)).toThrow(/agree/);

    await java.allow();

    expect((await java.detect()).needsAgreement).toBe(false);
    java.forget();
    expect(() => java.compile(work)).toThrow(/agree/);
  });

  test("gives javac and java their exact arguments, with the JDK folder as the only read grant", async () => {
    const folder = await jdk("args", "25.0.5");
    const java = createJava({ folders: [folder], home });
    await java.allow();
    const work = path.join(workspace, "work-args");

    expect(java.compile(work)).toEqual({
      program: path.join(folder, "bin", "javac.exe"),
      args: ["-J-Duser.language=en", "-J-XX:+UseSerialGC", "-J-Xms16m", "-J-Xmx512m", "-encoding", "UTF-8", "-proc:none", "-classpath", work, "-source", "17", "-target", "17", "-Xlint:-options", "-d", work, "Main.java"],
      read: [folder],
    });
    expect(java.run(work)).toEqual({
      program: path.join(folder, "bin", "java.exe"),
      args: ["-XX:+UseSerialGC", "-Xms16m", "-Xmx128m", "-Dfile.encoding=UTF-8", "-Dstdout.encoding=UTF-8", "-Dstdin.encoding=UTF-8", "-cp", work, "Main"],
      read: [folder],
    });
  });
});

describe("the folders that could hold the sandbox's permission", () => {
  test("names every JDK folder, usable now or not, and no runtime or missing folder", async () => {
    const old = await jdk("grant-old", "11.0.20");
    const runtime = await jre("grant-runtime");
    const current = await jdk("grant-current", "25.0.5");

    const java = createJava({ folders: [old, runtime, path.join(workspace, "no-such-jdk"), current], home });

    await expect(java.grantable()).resolves.toEqual([old, current]);
  });
});

describe("the page's view of Java without a JDK", () => {
  test("lists Java as not found, with the reason, and starts nothing", async () => {
    const native = createNative({
      bin: path.join(workspace, "no-bin"),
      temp: workspace,
      toolchains: { java: createJava({ folders: [await jre("listed-runtime")], home }) },
    });

    const list = await native.compilers();

    expect(list).toContainEqual(
      expect.objectContaining({ language: "java", found: false, usable: false, reason: expect.stringMatching(/JDK/) }),
    );
    await native.close();
  });
});
