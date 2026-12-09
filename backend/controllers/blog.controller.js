import { Blog } from "../models/blog.model.js";
import mongoose from "mongoose";

export const createBlog = async (req, res) => {
  try {
    const { title, description, image } = req.body || {};
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ message: "Title is required" });
    }
    if (typeof description !== "string" || !description.trim()) {
      return res.status(400).json({ message: "Description is required" });
    }
    const blog = await Blog.create({
      title: title.trim(),
      description: description.trim(),
      image: typeof image === "string" ? image : "",
      author: req.user._id,
    });
    res.status(201).json({ success: true, blog });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getBlogs = async (req, res) => {
  try {
    if (req.user.role === "owner") {
      const blogs = await Blog.find().populate("author", "fullName email").sort({ createdAt: -1 });
      return res.json({ success: true, blogs });
    }
    const blogs = await Blog.find({
      $or: [{ status: "Active" }, { author: req.user._id }],
    }).populate("author", "fullName email").sort({ createdAt: -1 });
    res.json({ success: true, blogs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateBlog = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid blog id" });
    }
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    if (req.user.role !== "owner" && blog.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to edit this blog" });
    }

    const body = req.body || {};
    const updates = {};
    for (const field of ["title", "description", "image"]) {
      if (Object.hasOwn(body, field)) updates[field] = body[field];
    }
    const updatedBlog = await Blog.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    res.json({ success: true, blog: updatedBlog });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteBlog = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid blog id" });
    }
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    if (req.user.role !== "owner" && blog.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this blog" });
    }

    await blog.deleteOne();
    res.json({ success: true, message: "Blog removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateBlogStatus = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid blog id" });
    }
    const { status } = req.body || {};
    if (!["New", "Inactive", "Active"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const blog = await Blog.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    res.json({ success: true, message: `Blog status updated to ${status}`, blog });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};