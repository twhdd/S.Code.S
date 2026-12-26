"use client";

import { useState } from "react";
import { ModulePanel } from "@/components/ModulePanel";
import { Button } from "@/components/ui/Button";
import type { CourseOutline } from "./courses";

const CONTROL = "mt-1 block min-h-11 w-full rounded-panel border border-line bg-panel px-3 font-normal";
const NONE = { search: "", topic: "", level: "" };

export function Catalogue({ courses }: { courses: (CourseOutline & { ready: boolean })[] }) {
  const [filter, setFilter] = useState(NONE);
  const search = filter.search.trim().toLowerCase();
  const shown = courses.filter(
    (course) =>
      `${course.title} ${course.summary}`.toLowerCase().includes(search) &&
      (!filter.topic || course.topic === filter.topic) &&
      (!filter.level || course.level === filter.level),
  );

  const select = (key: "topic" | "level", label: string) => (
    <label className="text-sm font-bold">
      {label}
      <select
        className={CONTROL}
        value={filter[key]}
        onChange={(event) => setFilter({ ...filter, [key]: event.target.value })}
      >
        <option value="">All</option>
        {[...new Set(courses.map((course) => course[key]))].map((value) => (
          <option key={value}>{value}</option>
        ))}
      </select>
    </label>
  );

  return (
    <>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-bold">
          Search courses
          <input
            type="search"
            className={CONTROL}
            value={filter.search}
            onChange={(event) => setFilter({ ...filter, search: event.target.value })}
          />
        </label>
        {select("topic", "Topic")}
        {select("level", "Difficulty")}
      </div>
      {shown.length === 0 ? (
        <div className="mt-8">
          <p className="mb-3">No courses match.</p>
          <Button variant="quiet" onClick={() => setFilter(NONE)}>
            Clear filters
          </Button>
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {shown.map((course) => (
            <li key={course.slug}>
              <ModulePanel course={course} ready={course.ready} level="h2" />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
