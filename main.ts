// Cat-on-shoes lateness excuse generator.
// Zero dependencies, Node standard library only; safe in a read-only entry dir.

import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Step 1: Draft a small pool of candidate excuses. Each one is written as a
// text you would actually send, and each leans on a different specific detail:
// warm shoes, the unblinking stare, a past act of revenge, or pre-coffee peace.
const candidates: string[] = [
  "Sorry I'm late — my cat's asleep on both shoes, they're warm now, and last time I moved her she hid the left one under the couch for three days.",
  "Sorry, my cat is sitting on my shoes giving me the unblinking 'try it' stare, and last time I moved her she hid one under the couch for a week.",
  "Running late: my cat has claimed both shoes as a heated bed, stared me down when I reached for one, and I refuse to start a war before coffee.",
  "Sorry I'm late, my cat sat on my shoes, fell asleep purring, and waking her feels illegal in at least nine countries.",
  "On my way soon: my cat is using both my shoes as a mattress and just blinked at me like I was the one being unreasonable.",
  "Late because my cat is asleep on my shoes and moving her means she'll scream like I'm evicting her from a five-star hotel she pays rent for.",
];

// Step 2: Score specificity — concrete, relatable details (warmth, a stare,
// a named hiding place, a remembered consequence) beat generic cat jokes.
function specificityScore(line: string): number {
  const details = [
    "warm", "unblinking", "stare", "couch", "three days", "left one",
    "heated bed", "coffee", "purring", "mattress", "blinked", "hotel",
    "both shoes", "both my shoes", "asleep",
  ];
  const lower = line.toLowerCase();
  return details.reduce((sum, word) => sum + (lower.includes(word) ? 2 : 0), 0);
}

// Step 3: Score voice — it should read like a real excuse texted to a boss,
// teacher, or friend, so an apology or lateness opener and first-person
// ownership of the dilemma both earn points.
function voiceScore(line: string): number {
  let score = 0;
  if (/^(sorry|running late|on my way|late because)/i.test(line)) score += 3;
  if (/\bmy cat\b/i.test(line)) score += 2;
  if (/\bI\b/.test(line)) score += 1;
  if (/shoes/i.test(line)) score += 2;
  return score;
}

// Step 4: Score economy — the gate allows 1 to 159 characters, and a line
// that lands its joke without padding reads better head to head, so reward
// lines comfortably under the cap and penalize any that approach it.
function economyScore(line: string): number {
  if (line.length > 159) return -100;
  if (line.length >= 120 && line.length <= 150) return 4;
  if (line.length >= 90) return 2;
  return 0;
}

// Step 5: Reward a remembered consequence ("last time I moved her...") —
// it turns a cute image into a reason the sender genuinely cannot just
// pick the cat up, which is the relatable heart of the excuse.
function consequenceScore(line: string): number {
  return /last time/i.test(line) ? 3 : 0;
}

// Step 6: Combine the scores and pick the winner deterministically, so every
// run in any environment produces exactly the same entry.
function pickWinner(pool: string[]): string {
  let best = pool[0];
  let bestScore = -Infinity;
  for (const line of pool) {
    const total =
      specificityScore(line) + voiceScore(line) + economyScore(line) + consequenceScore(line);
    if (total > bestScore) {
      bestScore = total;
      best = line;
    }
  }
  return best;
}

// Step 7: Validate the winner against the gate before writing anything:
// one line, non-blank, UTF-8 text of 1 to 159 characters.
const winner = pickWinner(candidates).trim();
if (winner.length < 1 || winner.length > 159 || /[\r\n]/.test(winner)) {
  throw new Error(`winner failed gate validation (${winner.length} chars)`);
}

// Step 8: Write entry.txt into the grader-provided output directory, falling
// back to a local output/ folder for manual runs. Create the directory
// recursively, never delete or chmod the directory itself, and make the
// written file world-readable.
const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(process.cwd(), "output");
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, winner + "\n", "utf8");
chmodSync(outPath, 0o644);

console.log(winner);
console.log(`(${winner.length} characters)`);
