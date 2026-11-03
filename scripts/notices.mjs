import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
let out = "Confete — third-party notices\n\n";
for (const [path, p] of Object.entries(lock.packages)) {
  if (!path.startsWith("node_modules/") || p.dev) continue;
  out += "\n--- " + path.slice(13) + " " + p.version + " ---\n";
  for (const name of readdirSync(path).filter((n) =>
    /^licen[sc]e(\.|$)/i.test(n),
  ))
    out += readFileSync(path + "/" + name, "utf8") + "\n";
}
writeFileSync("public/third-party.txt", out);
