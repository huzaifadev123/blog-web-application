import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Box,
  Typography,
  IconButton,
  Link as MuiLink,
  MenuItem,
  Select,
  Skeleton,
  TextField,
} from "@mui/material";
import { Link } from "react-router";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AddIcon from "@mui/icons-material/Add";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import {
  MenuButtonBold,
  MenuButtonBulletedList,
  MenuButtonImageUpload,
  MenuButtonItalic,
  MenuButtonOrderedList,
  MenuButtonRedo,
  MenuButtonStrikethrough,
  MenuButtonUnderline,
  MenuButtonUndo,
  MenuControlsContainer,
  MenuDivider,
  MenuSelectHeading,
  ResizableImage,
  RichTextEditor,
} from "mui-tiptap";
import { apiClient } from "../api/apiClient.js";
import { useAuth } from "../context/AuthContext.jsx";

const emptyForm = { title: "", description: "", images: [""] };
const idOf = (value) => value?._id || value?.id || value;
const statusColor = { New: "default", Inactive: "warning", Active: "success" };
const plainText = (html) => {
  const container = document.createElement("div");
  container.innerHTML = html || "";
  return container.textContent?.trim() || "";
};
const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

function BlogFormDialog({ open, blog, onClose, onSaved }) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const editorRef = useRef(null);

  const [form, setForm] = useState(() =>
    blog
      ? {
          title: blog.title || "",
          description: blog.description || "",
          images: blog.images?.length
            ? [...blog.images]
            : blog.image
              ? [blog.image]
              : [""],
        }
      : emptyForm,
  );

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const description =
        editorRef.current?.editor?.getHTML() || form.description;
      const images = form.images.map((image) => image.trim()).filter(Boolean);
      const payload = {
        ...form,
        image: images[0] || "",
        images,
        description,
      };
      const result = blog
        ? await apiClient.put(`/blogs/${idOf(blog)}`, payload)
        : await apiClient.post("/blogs", payload);
      onSaved(result.data?.blog);
      onClose();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg">
      <DialogTitle sx={{ fontWeight: 700 }}>
        {blog ? "Edit post" : "Create new post"}
        <IconButton onClick={onClose} sx={{ float: "right" }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <form
          id="blog-form"
          onSubmit={submit}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
            paddingTop: 8,
          }}
        >
          <TextField
            label="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
            fullWidth
          />
          <div>
            <Typography
              sx={{
                mb: 1,
                fontSize: "0.875rem",
                fontWeight: 500,
                color: "#374151",
              }}
            >
              Post content
            </Typography>
            <RichTextEditor
              ref={editorRef}
              content={form.description || "<p></p>"}
              extensions={[StarterKit, Underline, ResizableImage]}
              shouldRerenderOnTransaction
              onUpdate={({ editor }) =>
                setForm((current) => ({
                  ...current,
                  description: editor.getHTML(),
                }))
              }
              renderControls={() => (
                <MenuControlsContainer>
                  <MenuSelectHeading />
                  <MenuDivider />
                  <MenuButtonBold />
                  <MenuButtonItalic />
                  <MenuButtonUnderline />
                  <MenuButtonStrikethrough />
                  <MenuDivider />
                  <MenuButtonBulletedList />
                  <MenuButtonOrderedList />
                  <MenuDivider />
                  <MenuButtonUndo />
                  <MenuButtonRedo />
                  <MenuDivider />
                  <MenuButtonImageUpload
                    onUploadFiles={async (files) => {
                      if (files.some((file) => file.size > 2 * 1024 * 1024)) {
                        throw new Error("Each image must be smaller than 2 MB");
                      }
                      return Promise.all(
                        files.map(async (file) => ({
                          src: await readAsDataUrl(file),
                          alt: file.name,
                        })),
                      );
                    }}
                    inputProps={{
                      accept: "image/*",
                      multiple: false,
                    }}
                  />
                </MenuControlsContainer>
              )}
              sx={{ "& .MuiTiptap-RichTextField-content": { minHeight: 260 } }}
            />
          </div>
          <Box>
            <Typography
              sx={{
                mb: 1,
                fontSize: "0.875rem",
                fontWeight: 500,
                color: "#374151",
              }}
            >
              Images (optional)
            </Typography>
            <Box sx={{ display: "grid", gap: 1.5 }}>
              {form.images.map((image, index) => (
                <Box
                  key={index}
                  sx={{ display: "flex", alignItems: "center", gap: 1 }}
                >
                  <TextField
                    label={`Image URL ${index + 1}`}
                    value={image}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        images: current.images.map((value, imageIndex) =>
                          imageIndex === index ? event.target.value : value,
                        ),
                      }))
                    }
                    fullWidth
                  />
                  {form.images.length > 1 && (
                    <IconButton
                      aria-label={`Remove image ${index + 1}`}
                      onClick={() =>
                        setForm((current) => ({
                          ...current,
                          images: current.images.filter(
                            (_value, imageIndex) => imageIndex !== index,
                          ),
                        }))
                      }
                    >
                      <DeleteIcon />
                    </IconButton>
                  )}
                </Box>
              ))}
            </Box>
            <Button
              sx={{ mt: 1 }}
              startIcon={<AddIcon />}
              disabled={form.images.length >= 10}
              onClick={() =>
                setForm((current) => ({
                  ...current,
                  images: [...current.images, ""],
                }))
              }
            >
              Add image
            </Button>
          </Box>
        </form>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          type="submit"
          form="blog-form"
          variant="contained"
          disabled={saving}
        >
          {saving ? "Saving…" : "Save post"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function Blog() {
  const { user, isAuthenticated } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const loadBlogs = () =>
    apiClient
      .get("/blogs")
      .then((result) => setBlogs(result.data?.blogs || []));
  useEffect(() => {
    loadBlogs()
      .catch((requestError) => {
        if (requestError.status !== 401) setError(requestError.message);
      })
      .finally(() => setLoading(false));
  }, []);

  const openLogin = () =>
    window.dispatchEvent(
      new CustomEvent("open-auth", { detail: { mode: "login" } }),
    );
  const canManage = (blog) =>
    user?.role === "owner" || idOf(blog.author) === idOf(user);

  const removeBlog = async () => {
    try {
      await apiClient.delete(`/blogs/${idOf(deleting)}`);
      setBlogs((current) =>
        current.filter((blog) => idOf(blog) !== idOf(deleting)),
      );
      setDeleting(null);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const changeStatus = async (blog, status) => {
    try {
      const result = await apiClient.put(`/blogs/${idOf(blog)}/status`, {
        status,
      });
      setBlogs((current) =>
        current.map((item) =>
          idOf(item) === idOf(blog) ? result.data.blog : item,
        ),
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <Box sx={{ maxWidth: 1152, mx: "auto", px: { xs: 2, sm: 3 }, py: 6 }}>
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { sm: "center" },
          justifyContent: "space-between",
          gap: 2,
          mb: 4,
        }}
      >
        <div>
          <Typography
            variant="h3"
            sx={{ fontSize: "2rem", fontWeight: 800, color: "#111827" }}
          >
            Blogs
          </Typography>
          <Typography sx={{ mt: 1, color: "#4B5563" }}>
            Explore ideas, stories, and practical notes.
          </Typography>
        </div>
        <Button
          variant="contained"
          fullWidth
          sx={{ width: { xs: "100%", sm: "auto" } }}
          startIcon={isAuthenticated ? <AddIcon /> : undefined}
          onClick={() =>
            isAuthenticated
              ? (setEditing(null), setFormOpen(true))
              : openLogin()
          }
        >
          {isAuthenticated ? "Create new post" : "Log in to write"}
        </Button>
      </Box>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}
      {loading ? (
        <Box sx={{ display: "grid", gap: 2 }}>
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              style={{
                background: "white",
                border: "1px solid #e5e7eb",
                borderRadius: 12,
                padding: 20,
              }}
            >
              <Skeleton height={30} />
              <Skeleton />
              <Skeleton width="60%" />
            </div>
          ))}
        </Box>
      ) : blogs.length ? (
        <Box sx={{ display: "grid", gap: 2 }}>
          {blogs.map((blog) => (
            <article key={idOf(blog)} className="managed-post-card">
              <Link
                to={`/blog/${idOf(blog)}`}
                className="managed-post-cover"
                aria-label={`Read ${blog.title}`}
              >
                {blog.images?.[0] || blog.image ? (
                  <img
                    src={blog.images?.[0] || blog.image}
                    alt=""
                    loading="lazy"
                  />
                ) : (
                  <AutoStoriesOutlinedIcon />
                )}
              </Link>
              <Box className="managed-post-copy">
                <Box className="managed-post-title-row">
                  <MuiLink
                    component={Link}
                    to={`/blog/${idOf(blog)}`}
                    className="managed-post-title"
                  >
                    {blog.title}
                  </MuiLink>
                  <Chip
                    size="small"
                    label={blog.status}
                    color={statusColor[blog.status] || "default"}
                  />
                </Box>
                <Typography component="p" className="managed-post-excerpt">
                  {plainText(blog.description)}
                </Typography>
                <Typography component="p" className="managed-post-meta">
                  By{" "}
                  {blog.author?.fullName || blog.author?.email || "Anonymous"}
                  {blog.createdAt &&
                    ` · ${new Date(blog.createdAt).toLocaleDateString(
                      undefined,
                      {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      },
                    )}`}
                </Typography>
              </Box>
              <Box className="managed-post-actions">
                {canManage(blog) && (
                  <>
                    <Button
                      size="small"
                      startIcon={<EditOutlinedIcon />}
                      sx={{ flex: { xs: 1, sm: "none" } }}
                      onClick={() => {
                        setEditing(blog);
                        setFormOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                    <IconButton
                      aria-label="delete"
                      color="error"
                      onClick={() => setDeleting(blog)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </>
                )}
                {user?.role === "owner" && (
                  <Select
                    size="small"
                    value={blog.status}
                    onChange={(e) => changeStatus(blog, e.target.value)}
                    aria-label="Change status"
                  >
                    {["New", "Inactive", "Active"].map((status) => (
                      <MenuItem key={status} value={status}>
                        {status}
                      </MenuItem>
                    ))}
                  </Select>
                )}
                <MuiLink
                  component={Link}
                  to={`/blog/${idOf(blog)}`}
                  className="managed-post-read-link"
                  aria-label={`Read ${blog.title}`}
                >
                  <ArrowForwardRoundedIcon fontSize="small" />
                </MuiLink>
              </Box>
            </article>
          ))}
        </Box>
      ) : (
        <Box className="empty-blog">
          <span className="empty-blog-icon">
            <AutoStoriesOutlinedIcon />
          </span>
          <Typography component="h2">
            A blank page, full of possibility.
          </Typography>
          <Typography component="p">
            No stories have been published yet. Be the first to share something
            worth reading.
          </Typography>
          {isAuthenticated ? (
            <Button
              variant="contained"
              onClick={() => setFormOpen(true)}
              endIcon={<ArrowForwardRoundedIcon />}
            >
              Write the first post
            </Button>
          ) : (
            <Button
              variant="outlined"
              onClick={openLogin}
              endIcon={<ArrowForwardRoundedIcon />}
            >
              Sign in to get started
            </Button>
          )}
        </Box>
      )}
      <BlogFormDialog
        key={`${editing ? idOf(editing) : "new"}-${formOpen}`}
        open={formOpen}
        blog={editing}
        onClose={() => setFormOpen(false)}
        onSaved={(saved) =>
          setBlogs((current) =>
            editing
              ? current.map((item) =>
                  idOf(item) === idOf(saved) ? saved : item,
                )
              : [saved, ...current],
          )
        }
      />
      <Dialog open={Boolean(deleting)} onClose={() => setDeleting(null)}>
        <DialogTitle>Delete this post?</DialogTitle>
        <DialogContent>This action cannot be undone.</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleting(null)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={removeBlog}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export { Blog };
