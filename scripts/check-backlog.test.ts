import { describe, expect, test } from "bun:test";
import {
  type Backlog,
  type Milestone,
  type Task,
  findProblems,
  milestoneWaitsOn,
  renderGraph,
} from "./check-backlog";

const task = (id: string, overrides: Partial<Task> = {}): Task => ({
  id,
  title: `Title of ${id}`,
  status: "To Do",
  milestone: "m-0",
  dependencies: [],
  archived: false,
  body: "",
  ...overrides,
});

const milestone = (
  id: string,
  overrides: Partial<Milestone> = {},
): Milestone => ({
  id,
  title: `Milestone ${id}`,
  archived: false,
  ...overrides,
});

const valid = (): Backlog => ({
  milestones: [milestone("m-0"), milestone("m-1")],
  tasks: [
    task("TASK-1", { status: "Done" }),
    task("TASK-2", { status: "Ready", dependencies: ["TASK-1"] }),
    task("TASK-3", { milestone: "m-1", dependencies: ["TASK-2"] }),
  ],
});

describe("findProblems", () => {
  test("accepts a valid backlog", () => {
    expect(findProblems(valid())).toEqual([]);
  });

  test("rejects a task without a milestone", () => {
    const backlog = valid();
    backlog.tasks.push(task("TASK-4", { milestone: null }));
    expect(findProblems(backlog)).toEqual(["TASK-4 has no milestone."]);
  });

  test("rejects a task whose milestone does not exist", () => {
    const backlog = valid();
    backlog.tasks.push(task("TASK-4", { milestone: "m-9" }));
    expect(findProblems(backlog)).toEqual([
      "TASK-4 points at milestone m-9, which does not exist.",
    ]);
  });

  test("rejects an active task in an archived milestone", () => {
    const backlog = valid();
    backlog.milestones.push(milestone("m-2", { archived: true }));
    backlog.tasks.push(task("TASK-4", { milestone: "m-2" }));
    expect(findProblems(backlog)).toEqual([
      "TASK-4 is active but its milestone m-2 is archived.",
    ]);
  });

  test("rejects a milestone without tasks", () => {
    const backlog = valid();
    backlog.milestones.push(milestone("m-2"));
    expect(findProblems(backlog)).toEqual([
      "Milestone m-2 (Milestone m-2) has no tasks.",
    ]);
  });

  test("counts archived tasks toward a milestone", () => {
    const backlog = valid();
    backlog.milestones.push(milestone("m-2", { archived: true }));
    backlog.tasks.push(
      task("TASK-4", { milestone: "m-2", status: "Done", archived: true }),
    );
    expect(findProblems(backlog)).toEqual([]);
  });

  test("rejects a dependency that does not exist", () => {
    const backlog = valid();
    backlog.tasks.push(task("TASK-4", { dependencies: ["TASK-99"] }));
    expect(findProblems(backlog)).toEqual([
      "TASK-4 depends on TASK-99, which does not exist.",
    ]);
  });

  test("rejects a dependency cycle", () => {
    const backlog = valid();
    backlog.tasks.push(
      task("TASK-4", { dependencies: ["TASK-5"] }),
      task("TASK-5", { dependencies: ["TASK-4"] }),
    );
    expect(findProblems(backlog)).toEqual([
      "Dependency cycle: TASK-4 -> TASK-5 -> TASK-4.",
    ]);
  });

  test("rejects a Ready task that still waits on another task", () => {
    const backlog = valid();
    backlog.tasks.push(
      task("TASK-4", { status: "Ready", dependencies: ["TASK-3"] }),
    );
    expect(findProblems(backlog)).toEqual([
      'TASK-4 is "Ready" but waits on TASK-3.',
    ]);
  });

  test("rejects a Blocked task that does not name its blocker", () => {
    const backlog = valid();
    backlog.tasks.push(task("TASK-4", { status: "Blocked" }));
    expect(findProblems(backlog)).toEqual([
      'TASK-4 is "Blocked" but its description has no "Blocker:" line.',
    ]);
  });

  test("accepts a Blocked task that names its blocker", () => {
    const backlog = valid();
    backlog.tasks.push(
      task("TASK-4", { status: "Blocked", body: "Blocker: upstream release." }),
    );
    expect(findProblems(backlog)).toEqual([]);
  });
});

describe("milestoneWaitsOn", () => {
  test("derives milestone order from unfinished task dependencies", () => {
    const waitsOn = milestoneWaitsOn(valid());
    expect(waitsOn.get("m-0")).toEqual([]);
    expect(waitsOn.get("m-1")).toEqual(["m-0"]);
  });

  test("stops waiting once the dependency is done", () => {
    const backlog = valid();
    const second = backlog.tasks[1];
    if (second === undefined) throw new Error("fixture changed");
    second.status = "Done";
    expect(milestoneWaitsOn(backlog).get("m-1")).toEqual([]);
  });
});

describe("renderGraph", () => {
  test("is deterministic and lists milestones, tasks and edges", () => {
    const graph = renderGraph(valid());
    expect(renderGraph(valid())).toBe(graph);
    expect(graph).toContain("| m-0 Milestone m-0 | 1 of 2 | nothing |");
    expect(graph).toContain("| m-1 Milestone m-1 | 0 of 1 | m-0 |");
    expect(graph).toContain('TASK1["TASK-1 Title of TASK-1"]:::done');
    expect(graph).toContain("TASK2 --> TASK3");
  });

  test("leaves archived tasks and milestones out", () => {
    const backlog = valid();
    backlog.milestones.push(milestone("m-2", { archived: true }));
    backlog.tasks.push(
      task("TASK-4", { milestone: "m-2", status: "Done", archived: true }),
    );
    const graph = renderGraph(backlog);
    expect(graph).not.toContain("TASK-4");
    expect(graph).not.toContain("m-2");
  });
});
