/**
 * Checks every translation against the Arabic files:  npm run check:messages
 * Same files and keys, same {placeholders}, plurals and <tags>, no empty text,
 * and no Arabic letters left in a translation.
 * It checks form only. Meaning still needs a person: see docs/i18n.md.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { parse, TYPE } from "@formatjs/icu-messageformat-parser";

const MESSAGES = path.resolve(import.meta.dirname, "../messages");
const SOURCE = "ar";

/** Keys that may keep Arabic text in a translation (each one on purpose). */
const ARABIC_ALLOWED = new Set([]);

const read = (locale, file) => JSON.parse(readFileSync(path.join(MESSAGES, locale, file), "utf8"));

/** { a: { b: "x" } } → [["a.b", "x"]] */
const flatten = (node, prefix = "") =>
  typeof node === "string"
    ? [[prefix, node]]
    : Object.entries(node).flatMap(([key, value]) => flatten(value, prefix ? `${prefix}.${key}` : key));

/** The parts code depends on: argument names and kinds, and tag names. */
function shape(message) {
  const found = new Set();
  const walk = (nodes) => {
    for (const node of nodes) {
      if (node.type === TYPE.literal || node.type === TYPE.pound) continue;
      const kind = node.type === TYPE.tag ? "tag" : node.type === TYPE.plural ? "plural" : "value";
      found.add(`${kind}:${node.value}`);
      if (node.children) walk(node.children);
      if (node.options) Object.values(node.options).forEach((option) => walk(option.value));
    }
  };
  walk(parse(message));
  return [...found].sort().join(" ");
}

const problems = [];
const files = readdirSync(path.join(MESSAGES, SOURCE)).filter((f) => f.endsWith(".json"));
const locales = readdirSync(MESSAGES).filter((l) => l !== SOURCE);

for (const locale of locales) {
  for (const file of files) {
    const where = `${locale}/${file}`;
    if (!existsSync(path.join(MESSAGES, locale, file))) {
      problems.push(`${where}: not translated yet`);
      continue;
    }
    const source = new Map(flatten(read(SOURCE, file)));
    const target = new Map(flatten(read(locale, file)));
    for (const key of target.keys()) if (!source.has(key)) problems.push(`${where} ${key}: not in Arabic`);
    for (const [key, text] of source) {
      const translated = target.get(key);
      if (translated === undefined) problems.push(`${where} ${key}: missing`);
      else if (!translated.trim()) problems.push(`${where} ${key}: empty`);
      else {
        if (shape(text) !== shape(translated))
          problems.push(`${where} ${key}: placeholders differ: [${shape(text)}] vs [${shape(translated)}]`);
        if (/\p{Script=Arabic}/u.test(translated) && !ARABIC_ALLOWED.has(key))
          problems.push(`${where} ${key}: Arabic letters left`);
      }
    }
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} problem(s).`);
  process.exit(1);
}
console.log(`OK: ${locales.join(", ")} match ${SOURCE} in ${files.length} files.`);
