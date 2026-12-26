import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";

/* Claude's hook that refuses to change archive/. It only reads the commands below: nothing here is ever run. */

const root = fileURLToPath(new URL("../..", import.meta.url)).replace(/\/$/, "");

function refuses(tool_name: string, tool_input: Record<string, string>) {
  const { status, stdout, stderr } = spawnSync("node", [`${root}/.claude/hooks/protect-archive.mjs`], {
    input: JSON.stringify({ tool_name, tool_input, cwd: root }),
    encoding: "utf8",
    env: { ...process.env, CLAUDE_PROJECT_DIR: root },
  });
  expect(status, stderr).toBe(0);
  return stdout.includes('"deny"');
}

describe("the archive lock", () => {
  test.each([
    "rm archive/index.html",
    "rm -rf archive",
    "rm -rf ./archive/",
    `rm "${root}/archive/index.html"`,
    "git rm archive/index.html",
    "git mv archive/index.html index.html",
    "git checkout main -- archive/index.html",
    "mv archive/index.html elsewhere.html",
    "echo hi > archive/index.html",
    "cat a >>archive/index.html",
    "ls && tee archive/new.html",
    "cp x archive/index.html",
    "cp x archive",
    "cd archive && rm index.html",
    "cd archive; echo a > index.html",
    "sed -i s/a/b/ archive/index.html",
    "perl -pi -e s/a/b/ archive/index.html",
    "truncate -s 0 archive/index.html",
    "find archive -delete",
    `python3 -c "open('archive/index.html','w').write('')"`,
    "cat > archive/index.html <<'E'\nhello\nE",
    "cat > notes.md <<'E'\nhello\nE\nrm archive/index.html",
  ])("refuses: %s", (command) => {
    expect(refuses("Bash", { command })).toBe(true);
  });

  test.each([
    "cat archive/index.html",
    "sed -n 1,20p archive/index.html",
    "grep -n rm archive/index.html > /tmp/out",
    "cp archive/index.html /tmp/x.html",
    "diff archive/index.html src/x",
    "sha256sum archive/index.html",
    "git add archive/index.html",
    "git log -- archive/",
    "cd archive && ls",
    "rm -rf out",
    "rm tests/e2e/archive.ts",
    "mv archived.txt x",
    "pnpm see hero --archive",
    "git commit -m 'Move the page to archive/ for good'",
    "cat > notes.md <<'E'\nNever run rm archive/index.html\nE",
  ])("allows: %s", (command) => {
    expect(refuses("Bash", { command })).toBe(false);
  });

  test("looks at where a file is, not at its name", () => {
    for (const tool of ["Edit", "Write"]) {
      expect(refuses(tool, { file_path: `${root}/archive/index.html` })).toBe(true);
      expect(refuses(tool, { file_path: "archive/new.txt" })).toBe(true);
      expect(refuses(tool, { file_path: `${root}/tests/unit/archive.ts` })).toBe(false);
      expect(refuses(tool, { file_path: "/tmp/archive/x" })).toBe(false);
    }
  });
});
