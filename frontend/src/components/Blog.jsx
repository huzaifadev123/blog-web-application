import { useEffect, useRef, useState } from "react";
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
import AddIcon from "@mui/icons-material/Add";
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

const emptyForm = { title: "", description: "", image: "" };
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
          image: blog.image || "",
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
      const result = blog
        ? await apiClient.put(`/blogs/${idOf(blog)}`, {
            ...form,
            description,
          })
        : await apiClient.post("/blogs", { ...form, description });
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
          <div>
            <p className="mb-2 text-sm font-medium text-[#374151]">
              Post content
            </p>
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
          fullWidth
          className="sm:max-w-fit"
          startIcon={isAuthenticated ? <AddIcon /> : undefined}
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
                    {plainText(blog.description)}
                  </p>
                  <p className="mt-3 text-xs text-[#4B5563]">
                    By{" "}
                    {blog.author?.fullName || blog.author?.email || "Anonymous"}
                  </p>
                </div>
                <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto lg:shrink-0">
                  {canManage(blog) && (
                    <>
                      <Button
                        size="small"
                        startIcon={<EditOutlinedIcon />}
                        className="flex-1 sm:flex-none"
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
