import type { Metadata } from "next";
import { Catalogue } from "@/features/catalog/Catalogue";
import { COURSES } from "@/features/catalog/courses";
import { hasLessons } from "@/features/content/courses";

export const metadata: Metadata = { title: "Courses" };

export default function CoursesPage() {
  return (
    <>
      <h1 className="text-4xl font-bold">Courses</h1>
      <Catalogue courses={COURSES.map((course) => ({ ...course, ready: hasLessons(course.slug) }))} />
    </>
  );
}
