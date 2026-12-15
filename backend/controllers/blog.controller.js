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

const presentBlog = (blog, user) => {
  const result = blog.toObject ? blog.toObject() : blog;
  const likes = result.likes || [];
  delete result.likes;
  return {
    ...result,
    image: result.image || result.images?.[0] || "",
    images: result.images?.length
      ? result.images
      : result.image
        ? [result.image]
        : [],
    likeCount: likes.length,
    likedByMe: Boolean(
      user && likes.some((like) => like.toString() === user._id.toString()),
    ),
  };
};

const populatedBlog = (id) => Blog.findById(id)
  .populate("author", "fullName")
  .populate("comments.user", "fullName");

const assertCanManage = (blog, user, action) => {
  if (user.role !== "owner" && blog.author.toString() !== user._id.toString()) {
    throw new ApiError(403, `Not authorized to ${action} this blog`);
  }
};

export const createBlog = async (req, res, next) => {
  try {
    const { image, images, ...fields } = req.validated;
    const blogImages = images.length ? images : image ? [image] : [];
    const blog = await Blog.create({
      ...fields,
      image: blogImages[0] || "",
      images: blogImages,
      author: req.user._id,
    });
    res.status(201).json(new ApiResponse(201, { blog }, "Blog created successfully"));
  } catch (error) { next(error); }
};

export const getBlogs = async (req, res, next) => {
  try {
    const filter = !req.user
      ? { status: "Active" }
      : req.user.role === "owner"
        ? {}
        : { $or: [{ status: "Active" }, { author: req.user._id }] };
    const blogs = await Blog.find(filter)
      .populate("author", "fullName")
      .populate("comments.user", "fullName")
      .sort({ createdAt: -1 });
    res.json(new ApiResponse(200, { blogs: blogs.map((blog) => presentBlog(blog, req.user)) }, "Blogs fetched successfully"));
  } catch (error) { next(error); }
};

export const updateBlog = async (req, res, next) => {
  try {
    const blog = await findBlogOrThrow(getBlogId(req));
    assertCanManage(blog, req.user, "edit");
    const fields = { ...req.validated };
    if (Object.hasOwn(fields, "images")) {
      fields.images = fields.images.filter(Boolean);
      fields.image = fields.images[0] || "";
    } else if (Object.hasOwn(fields, "image")) {
      fields.images = fields.image ? [fields.image] : [];
    }
    Object.assign(blog, fields);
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

export const toggleBlogLike = async (req, res, next) => {
  try {
    const blog = await findBlogOrThrow(getBlogId(req));
    const userId = req.user._id.toString();
    const likeIndex = blog.likes.findIndex((like) => like.toString() === userId);
    const liked = likeIndex === -1;
    if (liked) blog.likes.push(req.user._id);
    else blog.likes.splice(likeIndex, 1);
    await blog.save();
    res.json(new ApiResponse(200, { liked, likeCount: blog.likes.length }, liked ? "Blog liked" : "Like removed"));
  } catch (error) { next(error); }
};

export const addComment = async (req, res, next) => {
  try {
    const blog = await findBlogOrThrow(getBlogId(req));
    const parentCommentId = req.params.commentId || null;
    if (parentCommentId) {
      if (!mongoose.isValidObjectId(parentCommentId)) throw new ApiError(400, "Invalid comment id");
      if (!blog.comments.id(parentCommentId)) throw new ApiError(404, "Comment not found");
    }
    blog.comments.push({ user: req.user._id, text: req.validated.text, parentComment: parentCommentId });
    await blog.save();
    const updatedBlog = await populatedBlog(blog._id);
    res.status(201).json(new ApiResponse(201, { comment: updatedBlog.comments[updatedBlog.comments.length - 1], blog: presentBlog(updatedBlog, req.user) }, "Comment added successfully"));
  } catch (error) { next(error); }
};
