// Adds up the review files in a folder and prints Markdown.
// node summarise.mjs responses
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const FLAGS = { mislead: "wrong message", upset: "could upset", missing: "leaves something out", wrong: "states something wrong", hard: "too long or hard to use" };

export function summarise(files) {
  const batches = new Set(files.map((f) => f.batch));
  if (batches.size !== 1) throw new Error("Put the files for one batch in the folder at a time.");
  const seen = new Set();
  for (const f of files) {
    if (seen.has(f.reviewer)) throw new Error(`Reviewer ${f.reviewer} has 2 files. Keep only the newest one.`);
    seen.add(f.reviewer);
  }
  const versions = Object.keys(files[0].reviews[0].flags).sort();
  const choices = [...versions, "either", "neither"];
  const ids = files[0].reviews.map((r) => r.id);
  const get = (id) => files.map((f) => ({ role: f.role || "role not given", ...f.reviews.find((r) => r.id === id) }));
  const tally = (list) => choices.map((c) => list.filter((r) => r.choice === c).length);

  const lines = [`# Review: ${files[0].batch}`, "", `${files.length} reviewer${files.length === 1 ? "" : "s"}. These numbers are small. Use them to find problems to discuss, not as proof.`, "",
    `| Request | ${versions.join(" | ")} | Equally good | Would not use either | Skipped |`, `|---|${"---|".repeat(versions.length + 3)}`];
  for (const id of ids) {
    const list = get(id);
    lines.push(`| ${id} | ${tally(list).join(" | ")} | ${list.filter((r) => !r.choice).length} |`);
  }
  lines.push(`| **All** | ${tally(ids.flatMap(get)).join(" | ")} | ${ids.flatMap(get).filter((r) => !r.choice).length} |`);

  lines.push("", "## Problems and comments", "", "One serious problem matters more than the number of votes. Look first at “wrong message” and “could upset”.");
  for (const id of ids) {
    const list = get(id);
    const problems = versions.flatMap((v) => Object.entries(FLAGS).map(([key, label]) => [v, label, list.filter((r) => r.flags[v].includes(key)).length])).filter(([, , n]) => n);
    const comments = list.filter((r) => r.comment);
    if (!problems.length && !comments.length) continue;
    lines.push("", `### ${id}`, "", ...problems.map(([v, label, n]) => `- ${v}: ${label} (${n})`),
      ...comments.map((r) => `- ${r.role}, chose ${r.choice || "nothing"}: “${r.comment.replace(/\s+/g, " ")}”`));
  }
  return lines.join("\n") + "\n";
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const folder = process.argv[2] || "responses";
  const files = readdirSync(folder).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(join(folder, f), "utf8")));
  if (!files.length) {
    console.error(`No review files in ${folder}.`);
    process.exit(1);
  }
  console.log(summarise(files));
}
