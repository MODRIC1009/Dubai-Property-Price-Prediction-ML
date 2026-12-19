import fs from "node:fs";
import path from "node:path";
const files = [];
function collect(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) collect(p);
    else
      files.push({
        file: p,
        data: fs.readFileSync(p, "utf8"),
        encoding: "utf-8",
      });
  }
}
for (const dir of ["app", "components", "lib"]) collect(dir);
for (const file of [
  "package.json",
  "package-lock.json",
  "tsconfig.json",
  "next-env.d.ts",
  "next.config.ts",
])
  files.push({ file, data: fs.readFileSync(file, "utf8"), encoding: "utf-8" });
console.log(JSON.stringify(files));
