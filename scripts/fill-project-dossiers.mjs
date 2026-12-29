// Fills empty dossier fields on the projects already in the database.
//
//   node scripts/fill-project-dossiers.mjs           prints what it would change
//   node scripts/fill-project-dossiers.mjs --write   makes those changes
//
// It never replaces text that is already there, and never adds, removes, or
// reorders projects. Deploy the code that knows these fields before using --write:
// the older admin form would drop them the next time it saves.
import { fileURLToPath } from "url";
import path from "path";
import { Client } from "pg";
import nextEnv from "@next/env";
import { dossiers, drafts } from "./project-dossiers.mjs";

const isBlank = (value) =>
  value == null ||
  (typeof value === "string" && !value.trim()) ||
  (Array.isArray(value) && value.length === 0);

/** Returns a filled copy of the projects and a list of what was added. */
export function fillProjects(items, source = dossiers) {
  const changes = [];
  const filled = items.map((item) => {
    const added = Object.entries(Object.hasOwn(source, item.id) ? source[item.id] : {}).filter(
      ([name, value]) => isBlank(item[name]) && !isBlank(value)
    );
    for (const [name, value] of added) changes.push({ id: item.id, name, value });
    return added.length ? { ...item, ...Object.fromEntries(added) } : item;
  });
  return { items: filled, changes };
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
    // A dry run can't write, even by mistake. A real run locks the row, so an
    // admin save at the same moment can't be lost.
    await client.query(write ? "begin" : "begin read only");
    const { rows } = await client.query(
      `select data from site_content where key = 'portfolio'${write ? " for update" : ""}`
    );
    if (!Array.isArray(rows[0]?.data?.items)) throw new Error("No projects found in the database.");

    const data = rows[0].data;
    const { items, changes } = fillProjects(data.items);
    for (const { id, name, value } of changes) {
      console.log(`${id}.${name} = ${JSON.stringify(value)}`);
    }

    const ids = new Set(data.items.map((item) => item.id));
    const waiting = Object.entries(drafts).flatMap(([id, d]) => (d.unconfirmed ?? []).map((f) => `${id}.${f}`));
    const missing = Object.keys(drafts).filter((id) => !ids.has(id));
    const extra = [...ids].filter((id) => !Object.hasOwn(drafts, id));
    if (waiting.length) console.log(`\nHeld back until confirmed: ${waiting.join(", ")}`);
    if (missing.length) console.log(`Not in the database, skipped: ${missing.join(", ")}`);
    if (extra.length) console.log(`In the database with no draft: ${extra.join(", ")}`);

    if (write && changes.length) {
      await client.query(
        "update site_content set data = jsonb_set(data, '{items}', $1::jsonb) where key = 'portfolio'",
        [JSON.stringify(items)]
      );
    }
    await client.query(write ? "commit" : "rollback");
    console.log(
      write
        ? `\nWrote ${changes.length} fields.`
        : `\nDry run: ${changes.length} fields would be filled. Nothing was written.`
    );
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
