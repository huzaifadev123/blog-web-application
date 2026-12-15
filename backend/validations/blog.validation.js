import { z } from "zod";

const title = z.string().trim().min(3, "Title must be at least 3 characters").max(200);
const description = z
  .string()
  .trim()
  .min(10, "Description must be at least 10 characters")
  .max(2_900_000, "Description is too large");
const imageUrl = z
  .string()
  .trim()
  .max(2048, "Image URL is too long")
  .url("Image must be a valid URL")
  .or(z.literal(""));
const image = imageUrl.optional();
const images = z
  .array(imageUrl)
  .max(10, "You can add up to 10 images")
  .optional();

export const createBlogSchema = z.object({
  title,
  description,
  image: image.default(""),
  images: images.default([]),
});

export const updateBlogSchema = z.object({
  title: title.optional(),
  description: description.optional(),
  image,
  images,
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided",
});

export const updateBlogStatusSchema = z.object({
  status: z.enum(["New", "Inactive", "Active"]),
});

export const commentSchema = z.object({
  text: z.string().trim().min(1, "Comment cannot be empty").max(1000, "Comment is too long"),
});
