const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { JSDOM } = require("jsdom");
const root = path.resolve(__dirname, "..");
const target = path.join(root, "dist", "habits");
const assets = [
  "habits.css",
  "habits-state.mjs",
  "habits.mjs",
  "habits-entry.mjs",
];
fs.mkdirSync(path.join(target, "assets"), { recursive: true });
const html = fs.readFileSync(path.join(root, "views", "habits.html"), "utf8");
const doc = new JSDOM(html).window.document;
assert.equal(doc.querySelectorAll('input[type="checkbox"]').length, 8);
assert.equal(doc.querySelectorAll("fieldset").length, 2);
for (const node of doc.querySelectorAll("[src], link[href]")) {
  const url = node.getAttribute("src") || node.getAttribute("href");
  assert.ok(
    url.startsWith("/habits/assets/"),
    `Unexpected runtime asset: ${url}`,
  );
  assert.ok(assets.includes(path.basename(url)), `Missing asset: ${url}`);
}
for (const asset of assets) {
  const source = fs.readFileSync(path.join(root, "public", asset), "utf8");
  for (const match of source.matchAll(/from\s+["']\.\/([^"']+)["']/g)) {
    assert.ok(assets.includes(match[1]), `Missing module: ${match[1]}`);
  }
  fs.writeFileSync(path.join(target, "assets", asset), source);
}
fs.writeFileSync(path.join(target, "index.html"), html);
fs.writeFileSync(
  path.join(target, "manifest.json"),
  JSON.stringify({ entry: "/habits", assets }, null, 2),
);
console.log(
  "Built and validated dist/habits: HTML, 4 local assets, 8 habits, 2 groups.",
);
