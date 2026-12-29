import { expect, test } from "vitest";
import { mainFile } from "./protocol";

test("each language's learner file is the one its runner reads", () => {
  expect(mainFile("python")).toBe("main.py");
  expect(mainFile("javascript")).toBe("main.js");
  expect(mainFile("sql")).toBe("query.sql");
  expect(mainFile("cpp")).toBe("main.cpp");
  expect(mainFile("web")).toBe("index.html");
});

test("names the file a C learner writes", () => {
  expect(mainFile("c")).toBe("main.c");
});

test("names the file a C# or Java learner writes", () => {
  expect(mainFile("csharp")).toBe("Program.cs");
  expect(mainFile("java")).toBe("Main.java");
});
