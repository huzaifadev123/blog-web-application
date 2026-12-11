import express from "express";
import {
  createBlog,
  getBlogs,
  updateBlog,
  deleteBlog,
  updateBlogStatus,
  toggleBlogLike,
  addComment,
} from "../controllers/blog.controller.js";
import {
  optionalProtect,
  protect,
  ownerOnly,
} from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createBlogSchema,
  updateBlogSchema,
  updateBlogStatusSchema,
  commentSchema,
} from "../validations/blog.validation.js";

const router = express.Router();

router.route("/").get(optionalProtect, getBlogs).post(protect, validate(createBlogSchema), createBlog);

router
  .route("/:id")
  .put(protect, validate(updateBlogSchema), updateBlog)
  .delete(protect, deleteBlog);

// Owner only route to change status (New/Inactive/Active)
router.put(
  "/:id/status",
  protect,
  ownerOnly,
  validate(updateBlogStatusSchema),
  updateBlogStatus,
);

router.post("/:id/like", protect, toggleBlogLike);
router.post("/:id/comments", protect, validate(commentSchema), addComment);
router.post("/:id/comments/:commentId/reply", protect, validate(commentSchema), addComment);

export default router;
