import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Skeleton, Alert } from "@mui/material";
import { apiClient } from "../api/apiClient.js";

const relativeDate = (value) => {
  if (!value) return "Recently";
  const days = Math.max(
    0,
    Math.floor((Date.now() - new Date(value).getTime()) / 86400000),
  );
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const plainText = (content) => {
  const container = document.createElement("div");
  container.innerHTML = content || "";
  return container.textContent?.replace(/\s+/g, " ").trim() || "";
};

const categoryFor = (description) =>
  plainText(description).split(/\s+/)[0] || "General";

function BlogCard({ blog }) {
  const author = blog.author?.fullName || blog.author?.email || "Anonymous";
  return (
    <Link
      to={`/blog/${blog._id || blog.id}`}
      className="rounded-xl border border-gray-200 bg-white p-5 hover:shadow-md transition-shadow"
    >
      <span className="text-xs font-semibold text-[#2563EB] uppercase">
        {categoryFor(blog.description)}
      </span>
      <h2 className="mt-2 text-lg font-bold text-[#111827]">{blog.title}</h2>
      <p className="mt-2 text-sm text-[#4B5563] line-clamp-2">
        {plainText(blog.description)}
      </p>
      <p className="mt-3 text-xs text-[#4B5563]">
        {author} · {relativeDate(blog.createdAt)}
      </p>
    </Link>
  );
}

function Home() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiClient
      .get("/blogs")
      .then((result) => setBlogs(result.data?.blogs || []))
      .catch((requestError) => {
        if (requestError.status !== 401) setError(requestError.message);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
      <section className="text-center max-w-xl mx-auto mb-14">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827]">
          Welcome to My Blog<span className="text-[#2563EB]">.</span>
        </h1>
        <p className="mt-3 text-[#4B5563]">
          Thoughts on design, code, and building things on the web.
        </p>
      </section>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      {loading ? (
        <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="rounded-xl border border-gray-200 bg-white p-5"
            >
              <Skeleton width="30%" />
              <Skeleton height={30} />
              <Skeleton />
              <Skeleton width="80%" />
              <Skeleton width="55%" />
            </div>
          ))}
        </section>
      ) : blogs.length ? (
        <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map((blog) => (
            <BlogCard key={blog._id || blog.id} blog={blog} />
          ))}
        </section>
      ) : (
        <div className="text-center rounded-xl border border-gray-200 bg-white p-10">
          <p className="text-[#4B5563]">
            No blogs yet. Be the first to write one!
          </p>
          <Link
            to="/blog"
            className="inline-block mt-4 text-sm font-semibold text-[#2563EB] hover:text-[#1d4ed8]"
          >
            Write a post
          </Link>
        </div>
      )}
    </div>
  );
}

export { Home };
