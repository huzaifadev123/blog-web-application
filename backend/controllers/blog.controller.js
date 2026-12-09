import mongoose from "mongoose";
import { Blog } from "../models/blog.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const getBlogId = (req) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, "Invalid blog id");
  return req.params.id;
};

const findBlogOrThrow = async (id) => {
  const blog = await Blog.findById(id);
  if (!blog) throw new ApiError(404, "Blog not found");
  return blog;
};

const assertCanManage = (blog, user, action) => {
  if (user.role !== "owner" && blog.author.toString() !== user._id.toString()) {
    throw new ApiError(403, `Not authorized to ${action} this blog`);
  }
};

export const createBlog = async (req, res, next) => {
  try {
    const blog = await Blog.create({ ...req.validated, author: req.user._id });
    res.status(201).json(new ApiResponse(201, { blog }, "Blog created successfully"));
  } catch (error) { next(error); }
};

export const getBlogs = async (req, res, next) => {
  try {
    const filter = req.user.role === "owner" ? {} : { $or: [{ status: "Active" }, { author: req.user._id }] };
    const blogs = await Blog.find(filter).populate("author", "fullName email").sort({ createdAt: -1 });
    res.json(new ApiResponse(200, { blogs }, "Blogs fetched successfully"));
  } catch (error) { next(error); }
};

export const updateBlog = async (req, res, next) => {
  try {
    const blog = await findBlogOrThrow(getBlogId(req));
    assertCanManage(blog, req.user, "edit");
    Object.assign(blog, req.validated);
    await blog.save();
    res.json(new ApiResponse(200, { blog }, "Blog updated successfully"));
  } catch (error) { next(error); }
};

export const deleteBlog = async (req, res, next) => {
  try {
    const blog = await findBlogOrThrow(getBlogId(req));
    assertCanManage(blog, req.user, "delete");
    await blog.deleteOne();
    res.json(new ApiResponse(200, null, "Blog removed successfully"));
  } catch (error) { next(error); }
};

export const updateBlogStatus = async (req, res, next) => {
  try {
    const blog = await findBlogOrThrow(getBlogId(req));
    blog.status = req.validated.status;
    await blog.save();
    res.json(new ApiResponse(200, { blog }, `Blog status updated to ${blog.status}`));
  } catch (error) { next(error); }
};
