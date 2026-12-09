import express from "express";
import {
  createBlog,
  getBlogs,
  updateBlog,
  deleteBlog,
  updateBlogStatus,
} from "../controllers/blog.controller.js";
import { protect, ownerOnly } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createBlogSchema,
  updateBlogSchema,
  updateBlogStatusSchema,
} from "../validations/blog.validation.js";

const router = express.Router();

router.use(protect);

router.route("/").get(getBlogs).post(validate(createBlogSchema), createBlog);

router
  .route("/:id")
  .put(validate(updateBlogSchema), updateBlog)
  .delete(deleteBlog);

// Owner only route to change status (New/Inactive/Active)
router.put(
  "/:id/status",
  ownerOnly,
  validate(updateBlogStatusSchema),
  updateBlogStatus,
);

export default router;
