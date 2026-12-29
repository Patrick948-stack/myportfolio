// Fills empty French fields on the content already in the database.
//
//   node scripts/fill-french.mjs           prints what it would change
//   node scripts/fill-french.mjs --write   makes those changes
//
// It only adds `fr` text. It never replaces French that is already there and
// never touches the English. Deploy the code that knows these fields before
// using --write: the older admin would drop them the next time it saves.
// Run fill-project-dossiers.mjs first, so its text gets its French too.
import { fileURLToPath } from "url";
import path from "path";
import { Client } from "pg";
import nextEnv from "@next/env";
import { french } from "./french-content.mjs";

// The text fields that can have French, and where in each section they are.
const FIELDS = {
  hero: [["", ["titles", "headline", "subtitle"]]],
  about: [
    ["", ["bio", "bioMechanical", "bioSoftware"]],
    ["skills", ["category", "items"]],
    ["experiences", ["period", "role", "org", "description", "category"]],
    ["educations", ["year", "institution", "location", "degree"]],
  ],
  services: [["items", ["title", "description", "extra", "stack", "ctaLabel"]]],
  portfolio: [
    ["items", ["title", "description", "years", "org", "role", "status", "stack", "problem", "approach", "result"]],
    ["items.gallery", ["alt", "caption"]],
  ],
  writing: [["", ["title", "subtitle"]]],
  comingNext: [
    ["items", ["name", "needBehind", "description", "techStack"]],
    ["items.todos", ["text"]],
  ],
};

const isBlank = (value) =>
  value == null || (typeof value === "string" && !value.trim()) || (Array.isArray(value) && value.every(isBlank));

/** Every object a path leads to: "items.gallery" is each image of each item. */
function* findAll(value, steps, label) {
  if (!steps.length) return yield [value, label];
  const list = value[steps[0]] ?? [];
  for (const [i, item] of list.entries()) yield* findAll(item, steps.slice(1), `${label}.${item.id ?? `${steps[0]}[${i}]`}`);
}

/**
 * Returns a filled copy of a section, what was added, and any text that has no
 * French, which is normal for names and tools.
 * @param {string} key
 * @param {any} data
 * @param {Record<string, string>} source
 */
export function fillFrench(key, data, source = french) {
  const filled = structuredClone(data);
  /** @type {{ at: string, english: any, value: any }[]} */
  const changes = [];
  /** @type {{ at: string, text: string }[]} */
  const untranslated = [];
  for (const [where, fields] of FIELDS[key] ?? []) {
    for (const [item, label] of findAll(filled, where ? where.split(".") : [], key)) {
      for (const field of fields) {
        const english = item[field];
        if (isBlank(english) || !isBlank(item.fr?.[field])) continue;
        const has = (text) => Object.hasOwn(source, text);
        const parts = [english].flat();
        untranslated.push(...parts.filter((text) => !has(text)).map((text) => ({ at: `${label}.${field}`, text })));
        if (!parts.some(has)) continue;
        // Names and tools in a list stay as they are.
        const words = parts.map((text) => (has(text) ? source[text] : text));
        const value = Array.isArray(english) ? words : words[0];
        item.fr = { ...item.fr, [field]: value };
        changes.push({ at: `${label}.fr.${field}`, english, value });
      }
    }
  }
  return { data: filled, changes, untranslated };
}

async function main() {
  const write = process.argv.includes("--write");
  nextEnv.loadEnvConfig(path.dirname(path.dirname(fileURLToPath(import.meta.url))));
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set. Add it to .env.local first.");

  const client = new Client({
    connectionString,
    ssl: connectionString.includes("sslmode=disable") ? false : { rejectUnauthorized: false },
  });
  await client.connect();
  try {
    // A dry run can't write, even by mistake. A real run locks the rows, so an
    // admin save at the same moment can't be lost.
    await client.query(write ? "begin" : "begin read only");
    const { rows } = await client.query(`select key, data from site_content order by key${write ? " for update" : ""}`);
    let total = 0;
    for (const { key, data } of rows) {
      const result = fillFrench(key, data);
      total += result.changes.length;
      for (const { at, value } of result.changes) console.log(`${at} = ${JSON.stringify(value)}`);
      if (result.untranslated.length) {
        console.log(`\n${key}: left in English: ${[...new Set(result.untranslated.map(({ text }) => text))].join(" | ")}\n`);
      }
      if (write && result.changes.length) {
        await client.query("update site_content set data = $2 where key = $1", [key, JSON.stringify(result.data)]);
      }
    }
    await client.query(write ? "commit" : "rollback");
    console.log(write ? `\nWrote ${total} fields.` : `\nDry run: ${total} fields would be filled. Nothing was written.`);
  } finally {
    await client.end();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
