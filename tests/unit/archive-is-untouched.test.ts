import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

/* The original page is kept for good. If this fails, restore the file:
   git restore --source=HEAD archive/index.html. Don't change the fingerprint. */
test("the original page is exactly as it was", () => {
  const page = readFileSync(new URL("../../archive/index.html", import.meta.url));
  expect(createHash("sha256").update(page).digest("hex")).toBe(
    "64864b2dfff364f83848547c7cce04e29e61da799636da3960665166ebe764e8",
  );
});
