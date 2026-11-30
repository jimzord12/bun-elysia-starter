/**
 * Claude Code PostToolUse hook. Formats the file the agent just edited and
 * lints it, so problems come back to the agent straight away.
 *
 * Input: the hook's JSON on stdin, with the path at tool_input.file_path.
 * Exit 2 sends stderr back to the agent. Exit 0 stays silent.
 */
import { relative } from "node:path";

const LINTED = /\.(ts|tsx|js|mjs|cjs)$/;

function editedPath(input: unknown): string | null {
  if (typeof input !== "object" || input === null) return null;
  const toolInput: unknown = Reflect.get(input, "tool_input");
  if (typeof toolInput !== "object" || toolInput === null) return null;
  const filePath: unknown = Reflect.get(toolInput, "file_path");
  return typeof filePath === "string" && filePath !== "" ? filePath : null;
}

async function run(
  command: string[],
  cwd: string,
): Promise<{ code: number; output: string }> {
  const child = Bun.spawn(command, { cwd, stdout: "pipe", stderr: "pipe" });
  const [stdout, stderr, code] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ]);
  return { code, output: `${stdout}${stderr}`.trim() };
}

const repoRoot = `${import.meta.dir}/..`;
let input: unknown = null;
try {
  input = JSON.parse(await Bun.stdin.text());
} catch {
  process.exit(0);
}

const filePath = editedPath(input);
if (filePath === null || !(await Bun.file(filePath).exists())) process.exit(0);

const fromRoot = relative(repoRoot, filePath);
if (fromRoot.startsWith("..") || fromRoot.startsWith("node_modules"))
  process.exit(0);

await run(
  ["bun", "fmt", "--no-script", "--ignore-unknown", filePath],
  repoRoot,
);

if (LINTED.test(filePath)) {
  const lint = await run(
    ["bunx", "--no-install", "oxlint", "--type-aware", filePath],
    repoRoot,
  );
  if (lint.code !== 0) {
    console.error(`Lint problems in ${fromRoot}:\n${lint.output}`);
    process.exit(2);
  }
}
