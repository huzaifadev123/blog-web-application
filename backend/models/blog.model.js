import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  text: { type: String, required: true, trim: true, minlength: 1, maxlength: 1000 },
  parentComment: { type: mongoose.Schema.Types.ObjectId, default: null },
}, { timestamps: true });

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 200 },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2_900_000,
    },
    image: { type: String, default: "", maxlength: 2048 },
    images: { type: [String], default: [] },
    status: { 
      type: String, 
      enum: ["New", "Inactive", "Active"], 
      default: "New" 
    },
    author: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    comments: [commentSchema],
  },
  { timestamps: true }
);

export const Blog = mongoose.model("Blog", blogSchema);
