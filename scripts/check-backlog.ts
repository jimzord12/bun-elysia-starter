/**
 * Checks the rules in docs/backlog/conventions.md that Backlog.md does not
 * enforce, and keeps docs/backlog/graph.md in step with the task files.
 *
 *   bun scripts/check-backlog.ts          check; exit 1 on any problem
 *   bun scripts/check-backlog.ts --write  regenerate docs/backlog/graph.md
 */
import { readdir } from "node:fs/promises";
import { join } from "node:path";

export type Task = {
  id: string;
  title: string;
  status: string;
  milestone: string | null;
  dependencies: string[];
  archived: boolean;
  body: string;
};

export type Milestone = {
  id: string;
  title: string;
  archived: boolean;
};

export type Backlog = {
  tasks: Task[];
  milestones: Milestone[];
};

/** The status that means a task is finished. Must match backlog/config.yml. */
export const FINAL_STATUS = "Done";
/** Statuses that claim a task can be worked on now. */
const STARTABLE_STATUSES = ["Ready", "In Progress"];
const BLOCKED_STATUS = "Blocked";

const idNumber = (id: string): number => Number(id.replace(/\D+/g, ""));
const byId = (a: { id: string }, b: { id: string }): number =>
  idNumber(a.id) - idNumber(b.id);

export function findProblems(backlog: Backlog): string[] {
  const problems: string[] = [];
  const tasks = new Map(backlog.tasks.map((task) => [task.id, task]));
  const milestones = new Map(backlog.milestones.map((m) => [m.id, m]));
  const active = backlog.tasks.filter((task) => !task.archived).toSorted(byId);

  for (const task of active) {
    if (task.milestone === null) {
      problems.push(`${task.id} has no milestone.`);
    } else {
      const milestone = milestones.get(task.milestone);
      if (milestone === undefined) {
        problems.push(
          `${task.id} points at milestone ${task.milestone}, which does not exist.`,
        );
      } else if (milestone.archived) {
        problems.push(
          `${task.id} is active but its milestone ${milestone.id} is archived.`,
        );
      }
    }

    const openDependencies: string[] = [];
    for (const dependencyId of task.dependencies) {
      const dependency = tasks.get(dependencyId);
      if (dependency === undefined) {
        problems.push(
          `${task.id} depends on ${dependencyId}, which does not exist.`,
        );
      } else if (dependency.status !== FINAL_STATUS) {
        openDependencies.push(dependencyId);
      }
    }

    if (
      STARTABLE_STATUSES.includes(task.status) &&
      openDependencies.length > 0
    ) {
      problems.push(
        `${task.id} is "${task.status}" but waits on ${openDependencies.join(", ")}.`,
      );
    }

    if (task.status === BLOCKED_STATUS && !/blocker:/i.test(task.body)) {
      problems.push(
        `${task.id} is "Blocked" but its description has no "Blocker:" line.`,
      );
    }
  }

  for (const milestone of [...backlog.milestones].toSorted(byId)) {
    const hasTask = backlog.tasks.some(
      (task) => task.milestone === milestone.id,
    );
    if (!hasTask) {
      problems.push(
        `Milestone ${milestone.id} (${milestone.title}) has no tasks.`,
      );
    }
  }

  problems.push(...findCycles(backlog.tasks));
  return problems;
}

function findCycles(tasks: Task[]): string[] {
  const dependenciesOf = new Map(tasks.map((t) => [t.id, t.dependencies]));
  const state = new Map<string, "visiting" | "done">();
  const cycles: string[] = [];

  const visit = (id: string, path: string[]): void => {
    if (state.get(id) === "done") return;
    if (state.get(id) === "visiting") {
      const cycle = [...path.slice(path.indexOf(id)), id];
      cycles.push(`Dependency cycle: ${cycle.join(" -> ")}.`);
      return;
    }
    state.set(id, "visiting");
    for (const next of dependenciesOf.get(id) ?? []) {
      if (dependenciesOf.has(next)) visit(next, [...path, id]);
    }
    state.set(id, "done");
  };

  for (const task of [...tasks].toSorted(byId)) visit(task.id, []);
  return cycles;
}

/** Milestone A waits on milestone B when a task in A depends on an unfinished task in B. */
export function milestoneWaitsOn(backlog: Backlog): Map<string, string[]> {
  const tasks = new Map(backlog.tasks.map((task) => [task.id, task]));
  const result = new Map<string, string[]>();
  for (const milestone of backlog.milestones) {
    const waitsOn = new Set<string>();
    for (const task of backlog.tasks) {
      if (task.milestone !== milestone.id) continue;
      for (const dependencyId of task.dependencies) {
        const dependency = tasks.get(dependencyId);
        if (
          dependency !== undefined &&
          dependency.milestone !== null &&
          dependency.milestone !== milestone.id &&
          dependency.status !== FINAL_STATUS
        ) {
          waitsOn.add(dependency.milestone);
        }
      }
    }
    result.set(
      milestone.id,
      [...waitsOn].toSorted((a, b) => idNumber(a) - idNumber(b)),
    );
  }
  return result;
}

const mermaidText = (text: string): string =>
  text
    .replace(/["[\]{}()<>|`#;]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const shorten = (text: string, max: number): string =>
  text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;

const STATUS_CLASS: Record<string, string> = {
  Done: "done",
  "In Progress": "progress",
  Ready: "ready",
  Blocked: "blocked",
};

export function renderGraph(backlog: Backlog): string {
  const milestones = backlog.milestones
    .filter((m) => !m.archived)
    .toSorted(byId);
  const tasks = backlog.tasks.filter((task) => !task.archived).toSorted(byId);
  const waitsOn = milestoneWaitsOn(backlog);
  const lines: string[] = [
    "# Backlog dependency graph",
    "",
    "Generated by `bun scripts/check-backlog.ts --write`. Do not edit by hand; `bun scripts/check-backlog.ts` fails when this file is out of date.",
    "",
    "## Milestones",
    "",
    "| Milestone | Done | Waits on |",
    "| --- | --- | --- |",
  ];

  for (const milestone of milestones) {
    const own = tasks.filter((task) => task.milestone === milestone.id);
    const done = own.filter((task) => task.status === FINAL_STATUS).length;
    const waits = (waitsOn.get(milestone.id) ?? []).join(", ") || "nothing";
    lines.push(
      `| ${milestone.id} ${milestone.title} | ${done} of ${own.length} | ${waits} |`,
    );
  }

  lines.push(
    "",
    "## Tasks",
    "",
    "An arrow points from a task to the task that waits for it.",
    "",
    "```mermaid",
    "flowchart LR",
  );
  for (const milestone of milestones) {
    lines.push(
      `  subgraph ${milestone.id.replace("-", "")}["${mermaidText(milestone.title)}"]`,
    );
    for (const task of tasks.filter((t) => t.milestone === milestone.id)) {
      const node = task.id.replace("-", "");
      const label = `${task.id} ${shorten(mermaidText(task.title), 44)}`;
      const cssClass = STATUS_CLASS[task.status];
      lines.push(
        `    ${node}["${label}"]${cssClass === undefined ? "" : `:::${cssClass}`}`,
      );
    }
    lines.push("  end");
  }
  for (const task of tasks) {
    for (const dependencyId of task.dependencies) {
      const dependency = backlog.tasks.find((t) => t.id === dependencyId);
      if (dependency === undefined || dependency.archived) continue;
      lines.push(
        `  ${dependencyId.replace("-", "")} --> ${task.id.replace("-", "")}`,
      );
    }
  }
  lines.push(
    "  classDef done fill:#d4edda,stroke:#28a745,color:#000",
    "  classDef progress fill:#cce5ff,stroke:#007bff,color:#000",
    "  classDef ready fill:#fff3cd,stroke:#d39e00,color:#000",
    "  classDef blocked fill:#f8d7da,stroke:#dc3545,color:#000",
    "```",
    "",
    "Green is done, blue is in progress, yellow is ready, red is blocked, and uncoloured is to do.",
    "",
  );
  return lines.join("\n");
}

function parseFile(text: string): {
  meta: Record<string, unknown>;
  body: string;
} {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
  if (match === null) return { meta: {}, body: text };
  const parsed: unknown = Bun.YAML.parse(match[1] ?? "");
  const meta: Record<string, unknown> =
    typeof parsed === "object" && parsed !== null
      ? Object.fromEntries(Object.entries(parsed))
      : {};
  return { meta, body: match[2] ?? "" };
}

const asString = (value: unknown): string | null =>
  typeof value === "string" && value.trim() !== "" ? value.trim() : null;

async function markdownFiles(directory: string): Promise<string[]> {
  try {
    const names = await readdir(directory);
    return names.filter((name) => name.endsWith(".md")).toSorted();
  } catch {
    return [];
  }
}

export async function loadBacklog(root: string): Promise<Backlog> {
  const tasks: Task[] = [];
  const milestones: Milestone[] = [];

  for (const [directory, archived] of [
    ["tasks", false],
    ["archive/tasks", true],
  ] as const) {
    for (const name of await markdownFiles(join(root, directory))) {
      const { meta, body } = parseFile(
        await Bun.file(join(root, directory, name)).text(),
      );
      const id = asString(meta["id"]);
      if (id === null) throw new Error(`${directory}/${name} has no id.`);
      const dependencies = Array.isArray(meta["dependencies"])
        ? meta["dependencies"].map(String)
        : [];
      tasks.push({
        id,
        title: asString(meta["title"]) ?? "",
        status: asString(meta["status"]) ?? "",
        milestone: asString(meta["milestone"]),
        dependencies,
        archived,
        body,
      });
    }
  }

  for (const [directory, archived] of [
    ["milestones", false],
    ["archive/milestones", true],
  ] as const) {
    for (const name of await markdownFiles(join(root, directory))) {
      const { meta } = parseFile(
        await Bun.file(join(root, directory, name)).text(),
      );
      const id = asString(meta["id"]);
      if (id === null) throw new Error(`${directory}/${name} has no id.`);
      milestones.push({ id, title: asString(meta["title"]) ?? "", archived });
    }
  }

  return { tasks, milestones };
}

if (import.meta.main) {
  const repoRoot = join(import.meta.dir, "..");
  const graphPath = join(repoRoot, "docs/backlog/graph.md");
  const backlog = await loadBacklog(join(repoRoot, "backlog"));
  const graph = renderGraph(backlog);

  if (process.argv.includes("--write")) {
    await Bun.write(graphPath, graph);
    console.log("Wrote docs/backlog/graph.md");
  }

  const problems = findProblems(backlog);
  const graphFile = Bun.file(graphPath);
  const current = (await graphFile.exists()) ? await graphFile.text() : "";
  if (current !== graph) {
    problems.push(
      "docs/backlog/graph.md is out of date. Run: bun scripts/check-backlog.ts --write",
    );
  }

  if (problems.length > 0) {
    console.error(`Backlog check failed with ${problems.length} problem(s):`);
    for (const problem of problems) console.error(`  - ${problem}`);
    process.exit(1);
  }
  const activeTasks = backlog.tasks.filter((task) => !task.archived).length;
  const activeMilestones = backlog.milestones.filter((m) => !m.archived).length;
  console.log(
    `Backlog check passed: ${activeTasks} tasks in ${activeMilestones} milestones.`,
  );
}
