import test from "node:test";
import assert from "node:assert/strict";
import { createBlogSchema } from "../validations/blog.validation.js";

test("blog validation permits content within the editor upload limit", () => {
  const result = createBlogSchema.safeParse({
    title: "A useful story",
    description: `<p>${"a".repeat(2_800_000)}</p>`,
  });

  assert.equal(result.success, true);
});

test("blog validation rejects content larger than the request limit", () => {
  const result = createBlogSchema.safeParse({
    title: "A useful story",
    description: `<p>${"a".repeat(2_900_001)}</p>`,
  });

  assert.equal(result.success, false);
});
