import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Course writing. A wide code block scrolls, so the keyboard has to be able to reach it. */
export function LessonText({ children }: { children: string }) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      components={{
        pre: ({ children }) => <pre tabIndex={0}>{children}</pre>,
      }}
    >
      {children}
    </Markdown>
  );
}
