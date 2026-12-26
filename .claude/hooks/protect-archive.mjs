/* Refuses anything that would change archive/. The original page is kept for
   good. Reading it, copying from it and running the tests against it are fine.
   tests/unit/archive-is-untouched.test.ts catches whatever slips past this. */
import { readFileSync } from "node:fs";
import { relative, resolve } from "node:path";

const { tool_name: tool, tool_input: input = {}, cwd = "." } = JSON.parse(readFileSync(0, "utf8"));
const root = process.env.CLAUDE_PROJECT_DIR || cwd;

const inArchive = (path) => /^archive(\/|$)/.test(relative(root, resolve(cwd, path)));

const MENTION = /(^|[\s"'=/>])archive(\/|["'\s;)]|$)/;
const CHANGES =
  /(^\s*|["'(]\s*|\b(sudo|xargs|command|env)\s+(-\S+\s+)*)(rm|rmdir|unlink|shred|truncate|mv|tee|patch|chmod|chown|ln|rsync|dd|install)\s|\bgit\s+(-C\s+\S+\s+)?(rm|mv|restore|checkout|clean)\b|\b(sed|perl)\b.*\s-\w*i|\bfind\b.*\s-(delete|exec)\b|\b(writeFile|appendFile|unlink|rename|rmSync|rmtree)|open\([^)]*["'][wa]/;
const REDIRECT_INTO = />{1,2}\s*["']?(\S*\/)?archive\//;
const COPY_INTO = /(^|\s)cp\s.*\s["']?(\S*\/)?archive(\/\S*)?["']?\s*$/;

/** What a heredoc writes to some file is only text, whatever it says. */
const TEXT = /(\bcat\s*>+[^\n]*<<-?\s*["']?(\w+)["']?[^\n]*\n)[\s\S]*?\n\2(?=\n|$)/g;

function changesArchive(command) {
  let inside = false;
  return command
    .replace(TEXT, "$1")
    .split(/&&|\|\||[;\n|]/)
    .some((part) => {
      if (/(^|\s)cd\s/.test(part)) inside = MENTION.test(part);
      if (!inside && !MENTION.test(part)) return false;
      return CHANGES.test(part) || REDIRECT_INTO.test(part) || COPY_INTO.test(part) || (inside && />/.test(part));
    });
}

const refused =
  tool === "Bash" ? changesArchive(input.command ?? "") : inArchive(input.file_path ?? input.notebook_path ?? "");

if (refused)
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason:
          "archive/ holds the original page and must never be changed or deleted. Copy what you need into src/ and change it there.",
      },
    }),
  );
