import mongoose from "mongoose";

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 200 },
    description: { type: String, required: true, trim: true, minlength: 10 },
    image: { type: String, default: "" }, 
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
  },
  { timestamps: true }
);

export const Blog = mongoose.model("Blog", blogSchema);
