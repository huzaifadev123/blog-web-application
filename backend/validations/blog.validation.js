import { z } from "zod";

const title = z.string().trim().min(3, "Title must be at least 3 characters").max(200);
const description = z.string().trim().min(10, "Description must be at least 10 characters");
const image = z.string().trim().url("Image must be a valid URL").optional().or(z.literal(""));

export const createBlogSchema = z.object({
  title,
  description,
  image: image.default(""),
});

export const updateBlogSchema = z.object({
  title: title.optional(),
  description: description.optional(),
  image,
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided",
});

export const updateBlogStatusSchema = z.object({
  status: z.enum(["New", "Inactive", "Active"]),
});

export const commentSchema = z.object({
  text: z.string().trim().min(1, "Comment cannot be empty").max(1000, "Comment is too long"),
});
