// Builds one review page from 2 result folders made by a11y-skills/tests/picture-scenarios/run.mjs.
// node build.mjs <older results folder> <newer results folder> --only S02,S07 --warning "death and abuse"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const here = fileURLToPath(new URL(".", import.meta.url));

export function makeBatch(folders, only, warning) {
  const runs = folders.map((folder) => ({
    name: basename(folder),
    outputs: new Map(JSON.parse(readFileSync(join(folder, "outputs.json"), "utf8")).outputs.map((o) => [o.id, o])),
  }));
  if (runs[0].name === runs[1].name) throw new Error("The 2 folders need different names.");
  const items = only.map((id) => {
    const found = runs.map((run) => run.outputs.get(id));
    if (found.some((o) => !o)) throw new Error(`${id} is not in both folders.`);
    if (found[0].prompt !== found[1].prompt) throw new Error(`${id} has a different request in each folder.`);
    return { id, prompt: found[0].prompt, answers: Object.fromEntries(runs.map((run, i) => [run.name, found[i].output])) };
  });
  return { batch: runs.map((run) => run.name).join("-vs-"), warning, items };
}

// "<" is written as < so that an answer cannot end the script element.
export const makePage = (batch, template) => template.replace("__DATA__", () => JSON.stringify(batch).replaceAll("<", "\\u003c"));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { only: { type: "string" }, warning: { type: "string" } } });
  if (positionals.length !== 2 || !values.only || !values.warning) {
    console.error('Use: node build.mjs <older folder> <newer folder> --only S02,S07 --warning "difficult subjects in these requests"');
    process.exit(1);
  }
  const batch = makeBatch(positionals, values.only.split(","), values.warning);
  mkdirSync(join(here, "pages"), { recursive: true });
  const file = join(here, "pages", `${batch.batch}.html`);
  writeFileSync(file, makePage(batch, readFileSync(join(here, "template.html"), "utf8")));
  console.log(`${file}\n${batch.items.length} requests`);
}
