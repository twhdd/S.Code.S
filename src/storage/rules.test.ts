import { describe, expect, test } from "vitest";
import { addDays, levelFor,levelStart, localDate, longestStreak, streak, weekOf } from "./rules";

describe("levels", () => {
  test("begin at 0, 50, 150 and 300 XP", () => {
    expect([1, 2, 3, 4].map(levelStart)).toEqual([0, 50, 150, 300]);
    expect([0, 49, 50, 149, 150, 300].map(levelFor)).toEqual([1, 1, 2, 2, 3, 4]);
  });
});

describe("days", () => {
  test("are the learner's local date, even just before midnight", () => {
    expect(localDate(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });

  test("a streak counts back from today, across a month end", () => {
    expect(streak(["2026-02-27", "2026-02-28", "2026-03-01"], "2026-03-01")).toBe(3);
  });

  test("an empty today does not break a streak, but an empty yesterday does", () => {
    expect(streak(["2026-03-01", "2026-03-02"], "2026-03-03")).toBe(2);
    expect(streak(["2026-03-01", "2026-03-02"], "2026-03-04")).toBe(0);
  });

  test("the longest streak may be in the past", () => {
    expect(longestStreak(["2026-01-01", "2026-01-02", "2026-01-03", "2026-02-10"])).toBe(3);
    expect(longestStreak([])).toBe(0);
  });

  // An imported file may hold this many, and every Submit works the streak out again.
  test("finds the longest run among very many days at once", () => {
    const days = Array.from({ length: 40_000 }, (_, index) => addDays("2000-01-01", index * 2));
    expect(longestStreak(days)).toBe(1);
  }, 2000);

  test("a week runs from Monday to Sunday", () => {
    expect(weekOf("2026-03-01")).toEqual([
      "2026-02-23",
      "2026-02-24",
      "2026-02-25",
      "2026-02-26",
      "2026-02-27",
      "2026-02-28",
      "2026-03-01",
    ]);
  });
});
