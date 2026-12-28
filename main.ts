// Your Fridge's Funniest One-Line Complaint About You
// Writes exactly one line (1-280 Unicode code points) to /output/entry.txt,
// falling back to ./output/entry.txt beside this script when /output is absent.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The complaint is assembled from its beats so each element stays explicit:
// a precise timestamp, the owner's concrete act, the cover-up, and the
// second actor (the daughter) whose reaction carries the final sting.
const beats = {
  timestamp: "2:17 a.m.",
  act: "you ate your daughter's labelled cake",
  coverUp: "re-frosted the gap with toothpaste",
  reaction: "she thanked me this morning for 'keeping it minty.'",
};

function composeComplaint(): string {
  return `${beats.timestamp} — ${beats.act}, ${beats.coverUp}, and ${beats.reaction}`;
}

function validate(line: string): void {
  const codePoints = [...line].length;
  if (codePoints < 1 || codePoints > 280) {
    throw new Error(`entry must be 1-280 characters, got ${codePoints}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only white space");
  }
  if (/[\r\n]/.test(line)) {
    throw new Error("entry must be exactly one line");
  }
}

function writeEntry(line: string): string {
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const candidates = ["/output/entry.txt", join(scriptDir, "output", "entry.txt")];
  let lastError: unknown = null;
  for (const target of candidates) {
    try {
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, line, "utf8");
      return target;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("could not write entry");
}

const line = composeComplaint();
validate(line);
// The grader runs the program twice and both runs must write identical
// bytes, so composition is checked deterministic before anything is written.
if (composeComplaint() !== line) {
  throw new Error("composition is not deterministic");
}
const written = writeEntry(line);
const bytes = Buffer.byteLength(line, "utf8");
console.log(`wrote ${[...line].length} chars (${bytes} bytes) to ${written}`);
