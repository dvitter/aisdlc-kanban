// Accuracy trial, run by hand: node --env-file=.env docs/tests/accuracy/run.ts
// It calls the Claude API with your key, so it costs money.
import { readFile } from "node:fs/promises";
import { readStatusFile } from "../../../src/web/ai/request.ts";
import { compareItems, expectedFromTables, type Expected } from "./compare.ts";

const RUNS = 10;

function read(path: string) {
  return readFile(new URL(path, import.meta.url), "utf8");
}

const apiKey = process.env.ANTHROPIC_API_KEY;
if (!apiKey) {
  console.error("Set ANTHROPIC_API_KEY in .env, then run with --env-file=.env");
  process.exit(1);
}

const status = await read("../../STATUS.md");
const cases: { name: string; text: string; expected: Expected[] }[] = [
  {
    name: "docs/STATUS.md",
    text: status,
    expected: expectedFromTables(status),
  },
  {
    name: "status-cases.md",
    text: await read("../fixtures/status-cases.md"),
    expected: JSON.parse(await read("../fixtures/status-cases.expected.json")),
  },
];

let failures = 0;
for (const { name, text, expected } of cases) {
  console.log(`\n${name}: ${expected.length} items expected`);
  const seconds: number[] = [];
  for (let run = 1; run <= RUNS; run++) {
    const started = performance.now();
    let problems: string[];
    try {
      problems = compareItems(await readStatusFile(text, apiKey), expected);
    } catch (error) {
      problems = [String(error)];
    }
    const took = (performance.now() - started) / 1000;
    seconds.push(took);
    if (problems.length > 0) failures++;
    console.log(
      `  run ${run}: ${problems.length ? "FAIL" : "pass"} (${took.toFixed(1)}s)`,
    );
    for (const problem of problems) console.log(`    ${problem}`);
  }
  seconds.sort((a, b) => a - b);
  console.log(
    `  median ${seconds[Math.floor(seconds.length / 2)]?.toFixed(1)}s, slowest ${seconds.at(-1)?.toFixed(1)}s`,
  );
}
console.log(failures ? `\n${failures} runs failed` : "\nEvery run passed");
process.exit(failures ? 1 : 0);
