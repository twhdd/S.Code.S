import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import type { Choice, CompilerInfo } from "../../runner/choice";
import type { Language } from "../../runner/protocol";
import { RunnerNotice } from "./RunnerNotice";

function show(language: Language, compiler: Partial<CompilerInfo>): string {
  const choice = { via: "browser", compiler: { language, found: false, usable: false, ...compiler } } as Choice;
  return renderToStaticMarkup(<RunnerNotice language={language} choice={choice} onChange={() => {}} />);
}

describe("Java, which has no browser runner", () => {
  test("says the code cannot run yet, and gives the JDK steps when none is found", () => {
    const html = show("java", {});

    expect(html).toContain("a JDK 17 or later");
    expect(html).toContain("https://adoptium.net/temurin/releases/?version=25");
    expect(html).toContain("Your code cannot run here");
    expect(html).not.toContain("in the browser");
  });

  test("with no launcher, says the code cannot run and what is needed", () => {
    const html = renderToStaticMarkup(<RunnerNotice language="java" choice={{ via: "browser" }} onChange={() => {}} />);

    expect(html).toContain("Your code cannot run here. Java runs only when S.Code.S is started on a PC with a JDK 17 or later installed.");
    expect(html).not.toContain("in the browser");
  });

  test("offers to allow the JDK, and does not say the code runs in the browser", () => {
    const html = show("java", {
      found: true,
      version: "25.0.5",
      path: "C:\\Program Files\\Eclipse Adoptium\\jdk-25\\bin\\javac.exe",
      folder: "C:\\Program Files\\Eclipse Adoptium\\jdk-25",
      needsAgreement: true,
    });

    expect(html).toContain("Java 25.0.5 was found at");
    expect(html).toContain("Until you allow it, your code cannot run.");
    expect(html).toContain("Allow and use Java");
    expect(html).not.toContain("in the browser");
  });
});

describe("C, which falls back to the browser like C++ and uses the same GCC steps", () => {
  test("says the code runs in the browser, and gives the GCC steps when none is found", () => {
    const html = show("c", {});

    expect(html).toContain("the GCC compiler");
    expect(html).toContain("pacman -S mingw-w64-ucrt-x86_64-gcc");
    expect(html).toContain("Your code runs in the browser");
  });

  test("offers to allow GCC for C, and says the grant stays until removed", () => {
    const html = show("c", {
      found: true,
      version: "16.2.0",
      path: "C:\\msys64\\ucrt64\\bin\\gcc.exe",
      folder: "C:\\msys64\\ucrt64",
      needsAgreement: true,
    });

    expect(html).toContain("GCC 16.2.0 was found at");
    expect(html).toContain("Allow and use GCC");
    expect(html).toContain("Until you allow it, your code runs in the browser.");
  });
});

describe("C++, which still falls back to the browser", () => {
  test("keeps saying the code runs in the browser until the learner allows GCC", () => {
    const html = show("cpp", {
      found: true,
      version: "16.2.0",
      path: "C:\\msys64\\ucrt64\\bin\\g++.exe",
      folder: "C:\\msys64\\ucrt64",
      needsAgreement: true,
    });

    expect(html).toContain("Until you allow it, your code runs in the browser.");
  });
});
