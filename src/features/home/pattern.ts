export type Pattern = readonly boolean[];

export const STARTING_PATTERN: Pattern = [true, false, false, true, false, false, true, false];

export function togglePad(pattern: Pattern, index: number): Pattern {
  return pattern.map((isOn, position) => (position === index ? !isOn : isOn));
}

export function patternToCode(pattern: Pattern): string {
  return `pads = [${pattern.map((isOn) => (isOn ? 1 : 0)).join(", ")}]`;
}

/** Matches what the program shown on the home page prints. */
export function patternToOutput(pattern: Pattern): string {
  return `Taps: ${pattern.filter(Boolean).length}`;
}
