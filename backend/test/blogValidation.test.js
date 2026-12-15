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

test("blog validation accepts up to ten image URLs", () => {
  const result = createBlogSchema.safeParse({
    title: "A useful story",
    description: "<p>Some useful content</p>",
    images: Array.from({ length: 10 }, (_, index) => `https://example.com/${index}.jpg`),
  });

  assert.equal(result.success, true);
});

test("blog validation rejects more than ten image URLs", () => {
  const result = createBlogSchema.safeParse({
    title: "A useful story",
    description: "<p>Some useful content</p>",
    images: Array.from({ length: 11 }, (_, index) => `https://example.com/${index}.jpg`),
  });

  assert.equal(result.success, false);
});
