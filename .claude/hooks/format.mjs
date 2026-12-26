/* Formats a file Claude has just written, and reports what the linter still minds. */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { relative, resolve } from "node:path";

const { tool_input: input = {} } = JSON.parse(readFileSync(0, "utf8"));
const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const file = resolve(input.file_path ?? "");
const biome = resolve(root, "node_modules/.bin/biome");
const ours = !relative(root, file).startsWith("..") && /\.(tsx?|mts|mjs|css|jsonc?)$/.test(file);

if (ours && existsSync(biome)) {
  const { status, stdout, stderr } = spawnSync(biome, ["check", "--write", "--no-errors-on-unmatched", file], {
    cwd: root,
    encoding: "utf8",
  });
  if (status) {
    console.error((stderr + stdout).slice(0, 4000));
    process.exit(2); /* 2 shows the message to Claude */
  }
}
