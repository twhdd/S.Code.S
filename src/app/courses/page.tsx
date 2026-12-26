import type { Metadata } from "next";
import { Catalogue } from "@/features/catalog/Catalogue";
import { COURSES } from "@/features/catalog/courses";
import { getOutline } from "@/features/content/courses";

export const metadata: Metadata = { title: "Courses" };

export default async function CoursesPage() {
  const outline = await getOutline();
  return (
    <>
      <h1 className="text-4xl font-bold">Courses</h1>
      <Catalogue
        courses={COURSES.map((course) => ({
          ...course,
          written: outline[course.slug]?.map((lesson) => lesson.slug) ?? [],
        }))}
      />
    </>
  );
}
