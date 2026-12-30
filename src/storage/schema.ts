/** What is stored, and therefore what an export file may hold. An import is untrusted input. */
import { z } from "../lib/zod";
import { CHALLENGE_XP, kindOf, LESSON_XP, PROJECT_XP } from "./rules";

/** 2 may hold projects, which a copy that only knows 1 would count as lessons. */
export const SCHEMA_VERSION = 2;
export const APP_ID = "S.Code.S";

const name = z.string().min(1).max(200);
const time = z.iso.datetime();
const day = z.iso.date();
const count = z.number().int().nonnegative().max(1_000_000);

/** The most one file may hold. Saving has the same limit, so a backup can always be imported. */
export const MAX_FILE_LENGTH = 200_000;

/** `lessonSlug` is "<course>/<lesson>", so two courses can use the same lesson name. */
const lesson = z
  .strictObject({
    lessonSlug: name,
    courseSlug: name,
    status: z.enum(["started", "completed"]),
    files: z.record(name, z.string().max(MAX_FILE_LENGTH)),
    completedAt: time.optional(),
    updatedAt: time,
  })
  .refine((row) => row.lessonSlug.startsWith(`${row.courseSlug}/`), "the lesson is not part of its course");
const attempt = z.strictObject({
  id: z.number().int().optional(),
  lessonSlug: name,
  passed: z.boolean(),
  checkIds: z.array(name).max(100),
  createdAt: time,
});
/** The amounts a pass of each kind pays. A file may claim only these, so an edit cannot grant more. */
const PAID = new Map<string, number[]>([
  ["lesson", [LESSON_XP]],
  ["challenge", [CHALLENGE_XP]],
  ["project", [PROJECT_XP.checkpoint, PROJECT_XP.final]],
]);
/** A key is "<kind>:<lesson slug>", as the store writes it. */
const reward = z
  .strictObject({ key: name, amount: z.number().int().min(0).max(80), createdAt: time, localDate: day })
  .refine((row) => {
    const cut = row.key.indexOf(":");
    if (cut < 1) return false;
    const slug = row.key.slice(cut + 1);
    return kindOf(slug) === row.key.slice(0, cut) && PAID.get(row.key.slice(0, cut))?.includes(row.amount) === true;
  }, "the XP does not match what it was paid for");
const achievement = z.strictObject({ achievementSlug: name, unlockedAt: time });
const activityDay = z.strictObject({ localDate: day, passes: count });
const settings = z.strictObject({
  weeklyTargetDays: z.number().int().min(1).max(7).optional(),
  lastExportAt: time.optional(),
  pathSlug: name.optional(),
});

export const exportFile = z.strictObject({
  app: z.literal(APP_ID),
  schemaVersion: z.union([z.literal(1), z.literal(SCHEMA_VERSION)]),
  exportedAt: time,
  lessonProgress: z.array(lesson).max(5000),
  attempts: z.array(attempt).max(100_000),
  rewards: z.array(reward).max(5000),
  achievements: z.array(achievement).max(1000),
  activityDays: z.array(activityDay).max(40_000),
  settings,
});

export type LessonRecord = z.infer<typeof lesson>;
export type Attempt = z.infer<typeof attempt>;
export type Reward = z.infer<typeof reward>;
export type Achievement = z.infer<typeof achievement>;
export type ActivityDay = z.infer<typeof activityDay>;
export type Settings = z.infer<typeof settings>;
export type ExportFile = z.infer<typeof exportFile>;
