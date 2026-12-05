#!/usr/bin/env node
// Fails the build if visitor-facing source text still contains a [placeholder] such as
// "[P.IVA]" or "[payment methods]". Business details belong in content/site.ts, where an
// empty value is hidden on the site instead of shown in brackets.
//
// Usage:
//   node scripts/check-placeholders.mjs                 scan the source (runs before every build)
//   node scripts/check-placeholders.mjs http://host:3000  also fetch every sitemap page and scan the HTML

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const WORDS = [
  "ragione sociale", "p\\.?\\s?iva", "indirizzo", "vat", "company", "address",
  "payment methods?", "cancellation terms?", "modalità di pagamento", "condizioni di annullamento",
  "способы оплаты", "условия отмены", "price", "цена", "prezzo", "todo", "tbd", "placeholder"
];
// "[P.IVA]" or "[payment methods]" match; code such as "[companyName, vatNumber]" does not.
const PATTERN = new RegExp("\\[\\s*(?:" + WORDS.join("|") + ")(?![\\wа-яё])[^\\]\\n`,&$]{0,40}\\]", "iu");
const ROOTS = ["app", "components", "content", "lib"];
const EXTENSIONS = new Set([".ts", ".tsx", ".json"]);

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, files);
    else if (EXTENSIONS.has(extname(name))) files.push(path);
  }
  return files;
}

const problems = [];
for (const root of ROOTS) {
  for (const file of walk(root)) {
    readFileSync(file, "utf8").split("\n").forEach((line, index) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("//") || trimmed.startsWith("*")) return; // code comments are fine
      const match = line.match(PATTERN);
      if (match) problems.push(`${file}:${index + 1}  ${match[0]}`);
    });
  }
}

const base = process.argv[2];
if (base) {
  const sitemap = await (await fetch(new URL("/sitemap.xml", base))).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(new URL(m[1]).pathname, base));
  for (const url of urls) {
    const html = (await (await fetch(url)).text()).replace(/<script[\s\S]*?<\/script>/g, "");
    const match = html.match(PATTERN);
    if (match) problems.push(`${url.pathname}  ${match[0]}`);
  }
  console.log(`Checked ${urls.length} pages at ${base}.`);
}

if (problems.length) {
  console.error("Placeholder text found (fill it in content/site.ts or remove it):\n" + problems.join("\n"));
  process.exit(1);
}
console.log("No [placeholder] text found.");
