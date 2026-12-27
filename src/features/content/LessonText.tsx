import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Course writing. A wide code block or table scrolls, so the keyboard has to be able to reach it. */
export function LessonText({ children }: { children: string }) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      components={{
        pre: ({ children }) => <pre tabIndex={0}>{children}</pre>,
        table: ({ children }) => (
          <div role="group" aria-label="Table" tabIndex={0} className="overflow-x-auto">
            <table>{children}</table>
          </div>
        ),
      }}
    >
      {children}
    </Markdown>
  );
}
