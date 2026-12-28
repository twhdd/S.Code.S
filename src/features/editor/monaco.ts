/** Everything that touches Monaco. Built on its own by tools/build-editor.mjs. */
import * as monaco from "monaco-editor/editor/editor.api.js";
import "monaco-editor/features/register.all.js";
import "monaco-editor/languages/definitions/cpp/register.js";
import "monaco-editor/languages/definitions/csharp/register.js";
import "monaco-editor/languages/definitions/css/register.js";
import "monaco-editor/languages/definitions/html/register.js";
import "monaco-editor/languages/definitions/java/register.js";
import "monaco-editor/languages/definitions/javascript/register.js";
import "monaco-editor/languages/definitions/python/register.js";
import "monaco-editor/languages/definitions/sql/register.js";

self.MonacoEnvironment = { getWorker: () => new Worker("/editor/editor.worker.js") };

const systemDark = matchMedia("(prefers-color-scheme: dark)");

function followTheme() {
  const chosen = document.documentElement.dataset.theme;
  monaco.editor.setTheme((chosen ? chosen === "dark" : systemDark.matches) ? "vs-dark" : "vs");
}

export function createEditor(
  host: HTMLElement,
  value: string,
  onChange: (value: string) => void,
  language: string,
  label: string,
) {
  followTheme();
  const observer = new MutationObserver(followTheme);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  systemDark.addEventListener("change", followTheme);

  const editor = monaco.editor.create(host, {
    value,
    language,
    ariaLabel: label,
    automaticLayout: true,
    minimap: { enabled: false },
    fontFamily: '"Commit Mono", ui-monospace, monospace',
    fontSize: 15,
    scrollBeyondLastLine: false,
    tabSize: ["javascript", "html", "css"].includes(language) ? 2 : 4,
    // Pop-up suggestions get in a beginner's way, and Enter must always start a new line.
    quickSuggestions: false,
    acceptSuggestionOnEnter: "off",
  });
  editor.onDidChangeModelContent(() => onChange(editor.getValue()));
  // Escape hands Tab back to the page, so keyboard users can get out.
  editor.onKeyDown((event) => {
    if (event.keyCode === monaco.KeyCode.Escape) editor.updateOptions({ tabFocusMode: true });
  });
  editor.onDidBlurEditorText(() => editor.updateOptions({ tabFocusMode: false }));

  return () => {
    observer.disconnect();
    systemDark.removeEventListener("change", followTheme);
    editor.getModel()?.dispose();
    editor.dispose();
  };
}
