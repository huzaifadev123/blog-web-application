import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Select,
  Skeleton,
  TextField,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { apiClient } from "../api/apiClient.js";
import { useAuth } from "../context/AuthContext.jsx";

const emptyForm = { title: "", description: "", image: "" };
const idOf = (value) => value?._id || value?.id || value;
const statusColor = { New: "default", Inactive: "warning", Active: "success" };

function BlogFormDialog({ open, blog, onClose, onSaved }) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState(() =>
    blog
      ? {
          title: blog.title || "",
          description: blog.description || "",
          image: blog.image || "",
        }
      : emptyForm,
  );

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const result = blog
        ? await apiClient.put(`/blogs/${idOf(blog)}`, form)
        : await apiClient.post("/blogs", form);
      onSaved(result.data?.blog);
      onClose();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle className="font-bold">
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
          className="flex flex-col gap-4 pt-2"
        >
          <TextField
            label="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
            fullWidth
          />
          <TextField
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
            fullWidth
            multiline
            minRows={5}
          />
          <TextField
            label="Image URL (optional)"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            fullWidth
          />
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-[#111827]">Blogs</h1>
          <p className="mt-2 text-[#4B5563]">
            Explore ideas, stories, and practical notes.
          </p>
        </div>
        <Button
          variant="contained"
          onClick={() =>
            isAuthenticated
              ? (setEditing(null), setFormOpen(true))
              : openLogin()
          }
        >
          {isAuthenticated ? "Create new post" : "Log in to write"}
        </Button>
      </div>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="bg-white border border-gray-200 rounded-xl p-5"
            >
              <Skeleton height={30} />
              <Skeleton />
              <Skeleton width="60%" />
            </div>
          ))}
        </div>
      ) : blogs.length ? (
        <div className="space-y-4">
          {blogs.map((blog) => (
            <article
              key={idOf(blog)}
              className="bg-white border border-gray-200 rounded-xl p-5"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-bold text-[#111827]">
                      {blog.title}
                    </h2>
                    <Chip
                      size="small"
                      label={blog.status}
                      color={statusColor[blog.status] || "default"}
                    />
                  </div>
                  <p className="mt-2 text-sm text-[#4B5563] line-clamp-2">
                    {blog.description}
                  </p>
                  <p className="mt-3 text-xs text-[#4B5563]">
                    By{" "}
                    {blog.author?.fullName || blog.author?.email || "Anonymous"}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {canManage(blog) && (
                    <>
                      <Button
                        size="small"
                        startIcon={<EditOutlinedIcon />}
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
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="text-center rounded-xl border border-gray-200 bg-white p-12">
          <p className="text-[#4B5563]">
            No blogs yet. Be the first to write one!
          </p>
          {isAuthenticated && (
            <Button
              sx={{ mt: 2 }}
              variant="outlined"
              onClick={() => setFormOpen(true)}
            >
              Create a post
            </Button>
          )}
        </div>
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
    </div>
  );
}

export { Blog };
