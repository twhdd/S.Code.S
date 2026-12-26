import type { Metadata } from "next";
import { getOutline } from "@/features/content/courses";
import { StartQuiz } from "@/features/quiz/StartQuiz";

export const metadata: Metadata = { title: "Start quiz" };

export default async function QuizPage() {
  return (
    <>
      <h1 className="text-4xl font-bold">Where to start</h1>
      <p className="mt-3 max-w-prose">Three questions. Leave out any you like.</p>
      <StartQuiz outline={await getOutline()} />
    </>
  );
}
