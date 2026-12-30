"use client";

import { useState } from "react";
import { COURSES } from "../catalog/courses";
import { progress } from "../../storage/app";
import { ACHIEVEMENTS, CHALLENGE_XP, LESSON_XP, levelFor, levelStart, localDate, PROJECT_XP, streak, weekOf } from "../../storage/rules";
import { DataSettings } from "./DataSettings";
import { useProgress } from "./useProgress";

const DEFAULT_TARGET = 3;
const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function ProgressView() {
  const { state, reload } = useProgress();
  const [targetFailed, setTargetFailed] = useState(false);
  if (state === null) return <p className="mt-6">Reading your progress…</p>;
  if (state === "off") {
    return (
      <p role="alert" className="mt-6">
        This browser is blocking storage, so progress cannot be saved or shown. Lessons still work.
      </p>
    );
  }

  const xp = state.rewards.reduce((total, reward) => total + reward.amount, 0);
  const level = levelFor(xp);
  const today = localDate(new Date());
  const dates = state.activityDays.map((day) => day.localDate);
  const active = new Set(dates);
  const week = weekOf(today);
  const target = state.settings.weeklyTargetDays ?? DEFAULT_TARGET;
  const days = week.filter((day) => active.has(day)).length;
  const run = streak(dates, today);

  return (
    <>
      <section aria-labelledby="level-title" className="mt-8">
        <h2 id="level-title" className="text-2xl font-bold">
          Level {level}
        </h2>
        <p className="mt-2 text-lg font-bold">{xp} XP</p>
        <progress
          className="mt-2 w-full max-w-md accent-[var(--accent)]"
          aria-label={`Progress to level ${level + 1}`}
          value={xp - levelStart(level)}
          max={levelStart(level + 1) - levelStart(level)}
        />
        <p className="text-ink-muted">{levelStart(level + 1) - xp} XP to the next level.</p>
      </section>

      <section aria-labelledby="week-title" className="mt-10">
        <h2 id="week-title" className="text-2xl font-bold">
          This week
        </h2>
        <ol className="mt-3 grid max-w-sm grid-cols-7 gap-1">
          {week.map((day, index) => (
            <li
              key={day}
              className={`flex h-11 flex-col items-center justify-center rounded-panel border text-sm ${
                active.has(day) ? "border-accent bg-accent text-on-accent" : "border-line"
              }`}
            >
              {DAY_NAMES[index]}
              <span className="sr-only">{active.has(day) ? "passed something" : "nothing passed"}</span>
              {active.has(day) && <span aria-hidden="true">✓</span>}
            </li>
          ))}
        </ol>
        <p className="mt-3">
          {days} of {target} days this week. Streak: {run} {run === 1 ? "day" : "days"}.
        </p>
        <label className="mt-2 block text-sm font-bold">
          Days a week to aim for
          <select
            className="ml-3 min-h-11 rounded-panel border border-line bg-panel px-3"
            value={target}
            onChange={(event) =>
              void progress.setWeeklyTarget(Number(event.target.value)).then(
                () => {
                  setTargetFailed(false);
                  reload();
                },
                (error) => {
                  console.warn("The weekly target could not be saved.", error);
                  setTargetFailed(true);
                },
              )
            }
          >
            {[1, 2, 3, 4, 5, 6, 7].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        {targetFailed && (
          <p role="alert" className="mt-2 font-bold text-fail">
            That could not be saved. This browser is blocking or out of storage.
          </p>
        )}
      </section>

      <section aria-labelledby="achievements-title" className="mt-10">
        <h2 id="achievements-title" className="text-2xl font-bold">
          Achievements
        </h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {ACHIEVEMENTS.map((achievement) => {
            const unlocked = state.achievements.some((item) => item.achievementSlug === achievement.slug);
            return (
              <li key={achievement.slug} className="rounded-panel border border-line bg-panel px-4 py-3">
                <h3 className="font-bold">
                  <span aria-hidden="true">{unlocked ? "● " : "○ "}</span>
                  {achievement.title}
                </h3>
                <p>{achievement.criteria}</p>
                <p className={`text-sm ${unlocked ? "text-pass" : "text-ink-muted"}`}>
                  {unlocked ? "Unlocked" : "Locked"}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="rules-title" className="mt-10 max-w-prose">
        <h2 id="rules-title" className="text-2xl font-bold">
          How this is counted
        </h2>
        <ul className="mt-3 list-disc space-y-1 pl-6">
          <li>Passing a lesson for the first time earns {LESSON_XP} XP. Passing it again earns none.</li>
          <li>Passing a challenge for the first time earns {CHALLENGE_XP} XP. It is not counted as a lesson.</li>
          <li>
            Finishing a project earns {PROJECT_XP.checkpoint} XP, or {PROJECT_XP.final} for a final project. It is not
            counted as a lesson.
          </li>
          <li>Levels begin at 0, 50, 150 and 300 XP, and each step is 50 XP longer than the last.</li>
          <li>A day counts when you pass something on it, even a lesson you have passed before.</li>
          <li>A streak is counted days in a row. It does not break until a whole day is missed.</li>
          <li>Resetting a course removes its code and passes. XP already earned stays.</li>
        </ul>
      </section>

      <DataSettings
        lastExportAt={state.settings.lastExportAt}
        courses={COURSES.filter((course) => state.lessons.some((lesson) => lesson.courseSlug === course.slug))}
        onChange={reload}
      />
    </>
  );
}
