/** Standard headers compiled once into a precompiled header that every C++ program gets. */
const STANDARD_HEADERS = [
  "iostream", "string", "vector", "array", "map", "set", "unordered_map", "unordered_set",
  "algorithm", "numeric", "cmath", "iomanip", "sstream", "utility", "optional", "memory", "functional",
];

const HEADER_TEXT = STANDARD_HEADERS.map((name) => `#include <${name}>`).join("\n") + "\n";

/** Shared with the program compile: a precompiled header only loads with the flags it was built with. */
// A null pointer traps instead of reading address 0, which wasm32 memory allows. The trap needs no runtime library.
export const COMPILE_FLAGS = ["-std=c++20", "-O0", "-fno-exceptions", "-fsanitize=null", "-fsanitize-trap=null"];

/**
 * Builds all.pch from all.h. runLLVM is passed in so this runs in Node and in the browser.
 * @param {import("@yowasp/clang").Command} runLLVM
 * @returns {Promise<{ "all.h": Uint8Array, "all.pch": Uint8Array }>}
 */
export async function buildHeaders(runLLVM) {
  const allH = new TextEncoder().encode(HEADER_TEXT);
  const errors = [];
  const options = { stderr: (bytes) => bytes && errors.push(new TextDecoder().decode(bytes)) };
  try {
    const tree = await runLLVM(
      ["clang++", ...COMPILE_FLAGS, "-x", "c++-header", "all.h", "-o", "all.pch"],
      { "all.h": allH },
      options,
    );
    return { "all.h": allH, "all.pch": /** @type {Uint8Array} */ (tree["all.pch"]) };
  } catch (error) {
    throw new Error(`Building the standard headers failed: ${errors.join("") || error.message}`);
  }
}
