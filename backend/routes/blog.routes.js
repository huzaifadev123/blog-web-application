import express from "express";
import { 
  createBlog, getBlogs, updateBlog, deleteBlog, updateBlogStatus 
} from "../controllers/blog.controller.js";
import { protect, ownerOnly } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.route("/")
  .get(getBlogs)
  .post(createBlog);

router.route("/:id")
  .put(updateBlog)
  .delete(deleteBlog);

// Owner only route to change status (New/Inactive/Active)
router.put("/:id/status", ownerOnly, updateBlogStatus);

export default router;