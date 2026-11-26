import { mkdirSync, writeFileSync } from "node:fs";

// One text message from the writer's future self (cap 200).
// Engine: the future self does not warn about money, hair or the plant - it
// reports that a sound the present self has lived with for years was never what
// it thought, and it is texting from the place that sound no longer exists in.
// The turn is the address, not the warning.

const LINE =
  "The noise your fridge makes? That's not the fridge. It's been the smoke alarm this whole time. I'm texting from the new place.";

const MAX_CHARS = 200;

// Criterion 5 names the obvious angles: still broke, still tired, the plant,
// the haircut, the courses.
const SATURATED =
  /\b(still broke|still tired|plant|haircut|courses?|gym membership|inbox|reply[- ]all|savings|bitcoin|lottery)\b/i;

function compose(): string {
  const text = LINE.trim();

  if (!text) throw new Error("empty line");
  if (/[\r\n]/.test(text)) throw new Error("must be a single line");
  if ([...text].length > MAX_CHARS) {
    throw new Error(`over the cap: ${[...text].length} > ${MAX_CHARS}`);
  }
  // criterion 1: it must be a message sent back to the present self.
  if (!/texting from|I'm writing|future me|from the future/i.test(text)) {
    throw new Error("criterion 1: it must read as sent back to the present self");
  }
  // criterion 3: specific details only this person's life would produce.
  for (const token of ["fridge", "smoke alarm"]) {
    if (!text.includes(token)) throw new Error(`criterion 3: lost "${token}"`);
  }
  // criterion 2: the payoff is the last clause and it has to close the line.
  if (!text.endsWith("the new place.")) {
    throw new Error("the payoff must be the last thing on the line");
  }
  // criterion 4: fast punch, no throat-clearing before the first question.
  if (!text.startsWith("The noise")) {
    throw new Error("criterion 4: open on the object, not on a greeting");
  }
  const drift = text.match(SATURATED);
  if (drift) {
    throw new Error(`angle the field already used: ${JSON.stringify(drift[0])}`);
  }
  return text;
}

const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const out = compose();

// Two grader runs, byte-identical artifacts: compose() is a pure constant.
if (compose() !== out) throw new Error("non-deterministic: two composes differ");
if (out !== out.normalize("NFC")) throw new Error("not NFC-normalised");

mkdirSync(dir, { recursive: true });
writeFileSync(`${dir}/entry.txt`, out);
console.log(`chars=${[...out].length} bytes=${Buffer.byteLength(out, "utf8")}`);
