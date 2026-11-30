const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const files = [
  "app.js",
  "routes/admin.js",
  "routes/shop.js",
  "utlis/path.js",
  "views/habits.html",
  ...fs.readdirSync(path.join(root, "public")).map((name) => `public/${name}`),
];
const forbidden = [
  /\beval\s*\(/,
  /\bnew\s+Function\s*\(/,
  /\.(?:innerHTML|outerHTML)\s*=/,
  /\bdocument\.write\s*\(/,
  /(?:src|href)\s*=\s*["'](?:https?:)?\/\//i,
  /(?:import|from)\s*["']https?:/i,
  /url\(\s*["']?https?:/i,
];
let failures = 0;
for (const file of files) {
  const source = fs.readFileSync(path.join(root, file), "utf8");
  for (const rule of forbidden) {
    if (rule.test(source)) {
      console.error(`Unsafe pattern ${rule} in ${file}`);
      failures++;
    }
  }
}
if (failures) process.exitCode = 1;
else
  console.log(
    `Static security scan passed for ${files.length} shipped files. Dependency audit follows.`,
  );
