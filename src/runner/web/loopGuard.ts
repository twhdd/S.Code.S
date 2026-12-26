import { parse } from "acorn";

const LOOPS = ["WhileStatement", "DoWhileStatement", "ForStatement", "ForInStatement", "ForOfStatement"];

type Node = { type: string; start: number; end: number; body: Node };

function loopBodies(node: unknown, found: Node[] = []): Node[] {
  if (Array.isArray(node)) node.forEach((child) => loopBodies(child, found));
  else if (node && typeof node === "object") {
    const candidate = node as Node;
    if (LOOPS.includes(candidate.type)) found.push(candidate.body);
    Object.values(node).forEach((child) => loopBodies(child, found));
  }
  return found;
}

/**
 * Calls `__guard()` on every turn of every loop. A web page's scripts share a thread with
 * the frame around them, so an endless loop cannot be stopped from outside.
 */
export function guardLoops(source: string): string {
  let tree: unknown;
  try {
    tree = parse(source, { ecmaVersion: "latest", allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true });
  } catch {
    return source;
  }
  const edits = loopBodies(tree).flatMap((body) =>
    body.type === "BlockStatement"
      ? [{ at: body.start + 1, text: "__guard();" }]
      : [
          { at: body.start, text: "{__guard();" },
          { at: body.end, text: "}" },
        ],
  );
  // From the end, so earlier positions stay valid.
  return edits
    .sort((a, b) => b.at - a.at)
    .reduce((code, { at, text }) => code.slice(0, at) + text + code.slice(at), source);
}
