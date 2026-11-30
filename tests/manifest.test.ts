import { describe, expect, test } from "bun:test";
import { stat } from "node:fs/promises";
import { envKeys } from "@/config/env";

/**
 * Keeps docs/feature-manifest.md true. The removal recipes in
 * docs/template-guide.md depend on it, so a stale entry would send someone
 * to delete the wrong things.
 */
type Entry = {
  name: string;
  kind: string;
  paths: string[];
  packages: string[];
  env: string[];
  wiring: string[];
  tables: string[];
  requires: string[];
  recipe: string;
};

const root = `${import.meta.dir}/..`;
const read = (path: string): Promise<string> =>
  Bun.file(`${root}/${path}`).text();

const manifestText = await read("docs/feature-manifest.md");
const block = /```yaml\n([\s\S]*?)\n```/.exec(manifestText)?.[1];
if (block === undefined)
  throw new Error("docs/feature-manifest.md has no yaml block");
const entries = Bun.YAML.parse(block) as Entry[];

const packageJson = JSON.parse(await read("package.json")) as {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};
const installed = new Set([
  ...Object.keys(packageJson.dependencies ?? {}),
  ...Object.keys(packageJson.devDependencies ?? {}),
]);
const appSource = (await read("src/app.ts")).replaceAll(/\s+/g, " ");
const guide = await read("docs/template-guide.md");

const exists = async (path: string): Promise<boolean> => {
  try {
    await stat(`${root}/${path}`);
    return true;
  } catch {
    return false;
  }
};

/** The schema files that still exist, joined, to look table names up in. */
const schemaSource = async (): Promise<string> => {
  const files = [
    "src/db/sqlite/schema.ts",
    "src/db/sqlite/auth-schema.ts",
    "src/db/postgres/schema.ts",
    "src/db/postgres/auth-schema.ts",
  ];
  const parts = await Promise.all(
    files.map(async (file) => ((await exists(file)) ? read(file) : "")),
  );
  return parts.join("\n");
};

test("the manifest lists at least the always-on health module", () => {
  expect(entries.map((entry) => entry.name)).toContain("health");
});

describe.each(entries)("manifest entry $name", (entry) => {
  test("every path exists", async () => {
    const missing = [];
    for (const path of entry.paths) {
      if (!(await exists(path))) missing.push(path);
    }
    expect(missing).toEqual([]);
  });

  test("every package is installed", () => {
    expect(entry.packages.filter((name) => !installed.has(name))).toEqual([]);
  });

  test("every environment variable is in the env schema", () => {
    expect(entry.env.filter((name) => !envKeys.includes(name))).toEqual([]);
  });

  test("every wiring line is in src/app.ts", () => {
    expect(
      entry.wiring.filter(
        (line) => !appSource.includes(line.replaceAll(/\s+/g, " ")),
      ),
    ).toEqual([]);
  });

  test("every table is defined in a schema file", async () => {
    const source = await schemaSource();
    expect(
      entry.tables.filter((table) => !source.includes(`"${table}"`)),
    ).toEqual([]);
  });

  test("everything it requires is also in the manifest", () => {
    const names = entries.map((other) => other.name);
    expect(entry.requires.filter((name) => !names.includes(name))).toEqual([]);
  });

  test("its recipe is a heading in the template guide", () => {
    if (entry.recipe === "Not removable") return;
    expect(guide).toContain(`### ${entry.recipe}`);
  });
});
