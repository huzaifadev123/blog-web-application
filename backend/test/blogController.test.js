import test from "node:test";
import assert from "node:assert/strict";
import { getBlogs } from "../controllers/blog.controller.js";
import { Blog } from "../models/blog.model.js";
import { optionalProtect } from "../middleware/auth.middleware.js";

const getBlogsWithUser = async (user) => {
  const originalFind = Blog.find;
  let filter;
  let response;
  const projections = [];
  const blog = {
    likes: [],
    toObject: () => ({ _id: "blog-1", status: "Active", likes: [] }),
  };
  const query = {
    populate(path, fields) {
      projections.push([path, fields]);
      return this;
    },
    sort() {
      return Promise.resolve([blog]);
    },
  };

  Blog.find = (queryFilter) => {
    filter = queryFilter;
    return query;
  };

  try {
    await getBlogs(
      { user },
      { json: (payload) => (response = payload) },
      (error) => {
        throw error;
      },
    );
    return { filter, response, projections };
  } finally {
    Blog.find = originalFind;
  }
};

test("public blog reads only include active posts", async () => {
  const { filter, response, projections } = await getBlogsWithUser(null);

  assert.deepEqual(filter, { status: "Active" });
  assert.equal(response.data.blogs[0].likedByMe, false);
  assert.deepEqual(projections, [
    ["author", "fullName"],
    ["comments.user", "fullName"],
  ]);
});

test("authenticated authors can also read their own non-public posts", async () => {
  const author = { _id: "author-1", role: "customer" };
  const { filter } = await getBlogsWithUser(author);

  assert.deepEqual(filter, {
    $or: [{ status: "Active" }, { author: author._id }],
  });
});

test("owners can read posts of every status", async () => {
  const { filter } = await getBlogsWithUser({
    _id: "owner-1",
    role: "owner",
  });

  assert.deepEqual(filter, {});
});

test("optional authentication permits requests without a bearer token", () => {
  let nextCalled = false;
  optionalProtect({ headers: {} }, {}, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
});
