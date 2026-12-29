// Replaces the Coming Next descriptions with the ones in coming-next-text.mjs.
//
//   node scripts/fill-coming-next.mjs           prints what it would change
//   node scripts/fill-coming-next.mjs --write   makes those changes
//
// Unlike the other two fill scripts, this one replaces text. It only does so
// where the text is still the version it was written from, so anything edited in
// the admin since then is kept. --write first saves a private copy of the old
// section in backups/, which git ignores. Run it before fill-french.mjs.
import { createHash } from "crypto";
import { mkdirSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import path from "path";
import { Client } from "pg";
import nextEnv from "@next/env";
import { descriptions } from "./coming-next-text.mjs";

export const fingerprint = (text) => createHash("sha256").update(text).digest("hex").slice(0, 12);

/**
 * Returns a copy of the section with the new text, and a list of what changed.
 * @param {any} data
 * @param {Record<string, Record<string, { from: string, to: string }>>} source
 */
export function fillNext(data, source = descriptions) {
  /** @type {{ at: string, before: string, after: string }[]} */
  const changes = [];
  /** @type {string[]} */
  const kept = [];
  const items = data.items.map((project) => {
    const next = { ...project };
    for (const [field, { from, to }] of Object.entries(source[project.id] ?? {})) {
      if (project[field] === to) continue;
      if (fingerprint(project[field] ?? "") !== from) {
        kept.push(`${project.id}.${field}`);
        continue;
      }
      next[field] = to;
      changes.push({ at: `${project.id}.${field}`, before: project[field], after: to });
    }
    // "I build the PDF parser" reads better in a plan as "Build the PDF parser".
    next.todos = project.todos.map((todo) => {
      const text = todo.text.replace(/^I ([a-z])/, (_, letter) => letter.toUpperCase());
      if (text !== todo.text) changes.push({ at: `${project.id}.todos.${todo.id}`, before: todo.text, after: text });
      return { ...todo, text };
    });
    return next;
  });
  return { data: { ...data, items }, changes, kept };
}

async function main() {
  const write = process.argv.includes("--write");
  const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  nextEnv.loadEnvConfig(root);
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set. Add it to .env.local first.");

  const client = new Client({
    connectionString,
    ssl: connectionString.includes("sslmode=disable") ? false : { rejectUnauthorized: false },
  });
  await client.connect();
  try {
    // A dry run can't write, even by mistake. A real run locks the row, so an
    // admin save at the same moment can't be lost.
    await client.query(write ? "begin" : "begin read only");
    const { rows } = await client.query(
      `select data from site_content where key = 'comingNext'${write ? " for update" : ""}`
    );
    if (!Array.isArray(rows[0]?.data?.items)) throw new Error("No Coming Next projects found in the database.");

    const { data, changes, kept } = fillNext(rows[0].data);
    for (const { at, before, after } of changes) console.log(`${at}\n  - ${before}\n  + ${after}`);
    if (kept.length) console.log(`\nEdited since, so left alone: ${kept.join(", ")}`);

    if (write && changes.length) {
      const folder = path.join(root, "backups");
      const file = path.join(folder, `coming-next-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
      mkdirSync(folder, { recursive: true });
      writeFileSync(file, JSON.stringify(rows[0].data, null, 2), { mode: 0o600 });
      console.log(`\nThe old text is saved in ${file}`);
      await client.query("update site_content set data = $1 where key = 'comingNext'", [JSON.stringify(data)]);
    }
    await client.query(write ? "commit" : "rollback");
    console.log(write ? `\nChanged ${changes.length} fields.` : `\nDry run: ${changes.length} fields would change. Nothing was written.`);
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
