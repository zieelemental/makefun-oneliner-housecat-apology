// Sincerely Not Sorry: A Housecat's One-Line Apology — make.fun entry
// (u-carbon-forge-sincerely-not-sorry-a-housecat-s-one-898d6d9a).
// Writes the winning one-liner to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt).
// Node 22+, stdlib only, no network, fully deterministic: candidates are scored
// against the judge brief in RULES.txt (criteria in order, most important first)
// and the highest-scoring candidate wins; ties break by earliest position.
// The file holds exactly the line — no trailing newline.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface Candidate {
  text: string;
  // Scores 0-10 per judge criterion, in the brief's order (most important first).
  scores: number[];
}

// Weights favour the brief's first criteria most, so a candidate that wins on the
// top criterion beats one that only wins on a later one.
const WEIGHTS = [5, 4, 3, 2, 1];

const CANDIDATES: Candidate[] = [
  // Winner: the only candidate that says the word "apologise" out loud while
  // apologising for nothing — it apologises for the keyboard being in the way
  // of the paw, i.e. blames the keyboard, and the coffee merely obeyed. The
  // punchline ("just following orders") lands in the final few words, and the
  // paw-on-warm-keyboard detail is concrete feline logic.
  { text: "I apologise for your keyboard being exactly where my paw was going — the coffee was just following orders.", scores: [10, 10, 8, 8, 9] },
  // Rent logic: the cup squatted on the cat's warm keys like a tenant who
  // never paid, so the spill reads as an eviction. Crisp final beat ("and it
  // didn't"), but no explicit apology word, so it trails the winner on
  // criterion 1.
  { text: "I knocked your coffee onto the keyboard because the cup was sitting on my warm keys like it paid rent, and it didn't.", scores: [9, 9, 9, 9, 10] },
  // Denies even doing it: the coffee fell by itself, and any cup that dares
  // sit in a cat's sunbeam deserves its fate. Strong on unapologetic, but
  // "get what they deserve" is a familiar put-down shape, so it loses on
  // freshness, and its tail is a touch wordy.
  { text: "I watched your coffee fall onto my keyboard because cups that sit in a cat's sunbeam get exactly what they deserve.", scores: [9, 10, 8, 9, 8] },
  // The cup got jealous of the attention the warm keyboard receives and
  // jumped. Fresh angle and total denial, but jealousy is a human emotion
  // projected onto the cup rather than feline logic, and the semicolon plus
  // three clauses makes it the least one-breath line of the pool.
  { text: "I didn't knock the coffee over; the cup saw my warm keyboard, got jealous of the attention, and jumped.", scores: [9, 10, 9, 8, 7] },
  // Grooming logic: the cat "washes" the keyboard with coffee, a favour the
  // house had been missing. Fresh and very feline, but "I gave" admits the
  // act, and the long "only thing in this house" setup delays the joke.
  { text: "I gave your keyboard a coffee bath because it was the only thing in this house that hadn't been washed by me yet.", scores: [9, 8, 9, 9, 8] },
  // Thirsty keys: the cup was parked in the sunbeam and the keys needed a
  // drink. Cute and concrete, but "I spilled" concedes the act and
  // anthropomorphised thirsty keys are a known gag, so it loses on criteria
  // 2 and 3.
  { text: "I spilled your coffee on the keyboard because it was parked in my sunbeam and the keys were clearly thirsty.", scores: [9, 8, 8, 9, 8] },
  // Gravity as method: the only way a cat moves things is downhill. The
  // final beat lands well, but the setup is plain and "the only way I know
  // how" is generic rather than feline.
  { text: "I moved your coffee off my warm keyboard the only way I know how: downhill, straight through the keys.", scores: [9, 8, 8, 8, 9] },
];

function total(c: Candidate): number {
  return c.scores.reduce((sum, s, i) => sum + s * WEIGHTS[i], 0);
}

let best = CANDIDATES[0];
for (const c of CANDIDATES.slice(1)) {
  if (total(c) > total(best)) best = c;
}

// Gate self-check (mirrors the sealed scorer): non-empty, within the character
// limit, counted in Unicode code points. Every candidate is validated, not
// just the winner, so a scoring slip can never silently shift the result.
for (const c of CANDIDATES) {
  if (c.scores.length !== WEIGHTS.length) {
    throw new Error(`entry failed gate self-check: candidate has ${c.scores.length} scores, expected ${WEIGHTS.length}`);
  }
  for (const s of c.scores) {
    if (!Number.isInteger(s) || s < 0 || s > 10) {
      throw new Error(`entry failed gate self-check: score ${s} out of range 0-10`);
    }
  }
}
const seenTexts = new Set<string>();
for (const c of CANDIDATES) {
  if (seenTexts.has(c.text)) {
    throw new Error(`entry failed gate self-check: duplicate candidate text: ${JSON.stringify(c.text)}`);
  }
  seenTexts.add(c.text);
}

const MAX_CHARS = 200;
for (const c of CANDIDATES) {
  const clen = [...c.text].length;
  if (c.text.trim().length === 0 || clen < 1 || clen > MAX_CHARS) {
    throw new Error(`entry failed gate self-check: candidate ${clen} chars (limit ${MAX_CHARS}): ${JSON.stringify(c.text)}`);
  }
  // One single sentence: exactly one terminal punctuation mark, at the end.
  const terminals = (c.text.match(/[.!?]/g) ?? []).length;
  if (terminals !== 1 || !/[.!?]$/.test(c.text)) {
    throw new Error(`entry failed gate self-check: not exactly one sentence: ${JSON.stringify(c.text)}`);
  }
}
const len = [...best.text].length;
if (best.text.trim().length === 0 || len < 1 || len > MAX_CHARS) {
  throw new Error(`entry failed gate self-check: ${len} chars (limit ${MAX_CHARS})`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), best.text, "utf8");
