import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { Alert, Skeleton } from "@mui/material";
import { apiClient } from "../api/apiClient.js";

function BlogDetail() {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadedId, setLoadedId] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { apiClient.get("/blogs").then((result) => { setBlog((result.data?.blogs || []).find((item) => (item._id || item.id) === id)); setLoadedId(id); }).catch((requestError) => setError(requestError.message)).finally(() => setLoading(false)); }, [id]);
  if (error) return <div className="max-w-3xl mx-auto px-4 py-16"><Alert severity="error">{error}</Alert></div>;
  if (loading || loadedId !== id) return <div className="max-w-3xl mx-auto px-4 py-16"><Skeleton height={50} /><Skeleton height={180} /></div>;
  if (!blog) return <div className="max-w-3xl mx-auto px-4 py-16 text-center"><h1 className="text-2xl font-bold text-[#111827]">Blog not found</h1><Link to="/" className="inline-block mt-4 text-[#2563EB]">Back home</Link></div>;
  return <article className="max-w-3xl mx-auto px-4 sm:px-6 py-14"><Link to="/" className="text-sm font-semibold text-[#2563EB]">← Back to posts</Link><h1 className="mt-6 text-3xl sm:text-4xl font-extrabold text-[#111827]">{blog.title}</h1><p className="mt-3 text-sm text-[#4B5563]">By {blog.author?.fullName || blog.author?.email || "Anonymous"}</p>{blog.image && <img src={blog.image} alt="" className="mt-8 w-full max-h-96 object-cover rounded-2xl" />}<p className="mt-8 whitespace-pre-wrap leading-8 text-[#4B5563]">{blog.description}</p></article>;
}

export { BlogDetail };
