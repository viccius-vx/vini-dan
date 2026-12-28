const fs = require("fs");

let failed = false;
for (const [script, document] of [["app.js", "index.html"], ["reader.js", "reader.html"]]) {
  const code = fs.readFileSync(script, "utf8");
  const markup = fs.readFileSync(document, "utf8");
  const ids = [...code.matchAll(/getElementById\("([^"]+)"\)/g)].map((match) => match[1]);
  const missing = [...new Set(ids)].filter((id) => !markup.includes(`id="${id}"`));
  console.log(`${script}: ${missing.length ? `IDs ausentes: ${missing.join(", ")}` : "todos os IDs encontrados"}`);
  failed ||= missing.length > 0;
}

for (const file of ["styles.css", "reader.css"]) {
  const css = fs.readFileSync(file, "utf8");
  let depth = 0;
  let minimum = 0;
  for (const character of css) {
    if (character === "{") depth += 1;
    if (character === "}") depth -= 1;
    minimum = Math.min(minimum, depth);
  }
  const valid = depth === 0 && minimum === 0;
  console.log(`${file}: chaves ${valid ? "balanceadas" : "inválidas"}`);
  failed ||= !valid;
}

const search = JSON.parse(fs.readFileSync("assets/search-index.json", "utf8"));
console.log(`Índice de busca: ${search.length} páginas`);
failed ||= search.length !== 180;

process.exitCode = failed ? 1 : 0;
