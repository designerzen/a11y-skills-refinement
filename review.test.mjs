import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { makeBatch, makePage } from "./build.mjs";
import { summarise } from "./summarise.mjs";

const root = mkdtempSync(join(tmpdir(), "review-"));
const folder = (name, outputs) => {
  mkdirSync(join(root, name));
  writeFileSync(join(root, name, "outputs.json"), JSON.stringify({ outputs }));
  return join(root, name);
};
const older = folder("v1", [{ id: "S01", prompt: "Q", output: "old </script><b>" }, { id: "S02", prompt: "Q2", output: "x" }]);
const newer = folder("v2", [{ id: "S01", prompt: "Q", output: "new $& answer" }, { id: "S02", prompt: "changed", output: "y" }]);

test("a page holds both answers and cannot be broken by their text", () => {
  const page = makePage(makeBatch([older, newer], ["S01"], "none"), '<script id="data">__DATA__</script>');
  assert.equal(page.match(/<\/script>/g).length, 1);
  const data = JSON.parse(page.slice('<script id="data">'.length, -"</script>".length));
  assert.deepEqual(data.items[0].answers, { v1: "old </script><b>", v2: "new $& answer" });
});

test("different or missing requests are rejected", () => {
  assert.throws(() => makeBatch([older, newer], ["S02"], "none"), /different request/);
  assert.throws(() => makeBatch([older, newer], ["S09"], "none"), /not in both/);
});

const review = (reviewer, choice, flags = [], comment = "") => ({ batch: "v1-vs-v2", reviewer, role: "", reviews: [{ id: "S01", choice, flags: { v2: flags, v1: [] }, comment }] });

test("votes, problems, and comments are added up", () => {
  const text = summarise([review("a", "v2"), review("b", "neither", ["mislead"], "No\nbox"), review("c", "")]);
  assert.match(text, /\| S01 \| 0 \| 1 \| 0 \| 1 \| 1 \|/);
  assert.match(text, /- v2: wrong message \(1\)/);
  assert.match(text, /role not given, chose neither: “No box”/);
});

test("the same reviewer or a mix of batches is rejected", () => {
  assert.throws(() => summarise([review("a", "v1"), review("a", "v2")]), /has 2 files/);
  assert.throws(() => summarise([review("a", "v1"), { ...review("b", "v1"), batch: "other" }]), /one batch/);
});
