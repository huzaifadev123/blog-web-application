import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { Alert, Button, IconButton, Skeleton, TextField } from "@mui/material";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ReplyIcon from "@mui/icons-material/Reply";
import SendIcon from "@mui/icons-material/Send";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DOMPurify from "dompurify";
import { apiClient } from "../api/apiClient.js";
import { useAuth } from "../context/AuthContext.jsx";

const idOf = (value) => value?._id || value?.id || value;

function CommentItem({
  comment,
  replies,
  onReply,
  replyFor,
  replyText,
  setReplyText,
  submitReply,
  submitting,
  isAuthenticated,
}) {
  const author = comment.user?.fullName || comment.user?.email || "Anonymous";
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#111827]">{author}</p>
          <p className="mt-1 text-xs text-[#4B5563]">
            {comment.createdAt
              ? new Date(comment.createdAt).toLocaleString()
              : "Just now"}
          </p>
        </div>
        {isAuthenticated && (
          <Button
            size="small"
            startIcon={<ReplyIcon />}
            onClick={() => onReply(idOf(comment))}
          >
            Reply
          </Button>
        )}
      </div>
      <p className="mt-3 text-sm leading-6 text-[#4B5563] whitespace-pre-wrap">
        {comment.text}
      </p>
      {replyFor === idOf(comment) && (
        <div className="mt-4 flex gap-2">
          <TextField
            size="small"
            fullWidth
            value={replyText}
            onChange={(event) => setReplyText(event.target.value)}
            placeholder="Write a reply..."
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                submitReply(idOf(comment));
              }
            }}
          />
          <IconButton
            color="primary"
            onClick={() => submitReply(idOf(comment))}
            disabled={submitting || !replyText.trim()}
            aria-label="send reply"
          >
            <SendIcon />
          </IconButton>
        </div>
      )}
      {replies.length > 0 && (
        <div className="mt-4 ml-4 sm:ml-8 space-y-3 border-l-2 border-gray-100 pl-4">
          {replies.map((reply) => (
            <CommentItem
              key={idOf(reply)}
              comment={reply}
              replies={[]}
              onReply={onReply}
              replyFor={replyFor}
              replyText={replyText}
              setReplyText={setReplyText}
              submitReply={submitReply}
              submitting={submitting}
              isAuthenticated={isAuthenticated}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function BlogDetail() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadedId, setLoadedId] = useState(null);
  const [error, setError] = useState("");
  const [commentText, setCommentText] = useState("");
  const [replyFor, setReplyFor] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadBlog = useCallback(
    () =>
      apiClient.get("/blogs").then((result) => {
        const nextBlog = (result.data?.blogs || []).find(
          (item) => idOf(item) === id,
        );
        setBlog(nextBlog || null);
        setLoadedId(id);
        setError("");
      }),
    [id],
  );
  useEffect(() => {
    loadBlog()
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [loadBlog]);

  const comments = blog?.comments || [];
  const rootComments = comments.filter((comment) => !comment.parentComment);
  const repliesFor = (commentId) =>
    comments.filter((comment) => idOf(comment.parentComment) === commentId);

  const requireLogin = () =>
    window.dispatchEvent(
      new CustomEvent("open-auth", { detail: { mode: "login" } }),
    );
  const toggleLike = async () => {
    if (!isAuthenticated) return requireLogin();
    try {
      const result = await apiClient.post(`/blogs/${id}/like`);
      setBlog((current) => ({
        ...current,
        likedByMe: result.data.liked,
        likeCount: result.data.likeCount,
      }));
    } catch (requestError) {
      setError(requestError.message);
    }
  };
  const submitComment = async (parentCommentId = null) => {
    if (!isAuthenticated) return requireLogin();
    const text = parentCommentId ? replyText : commentText;
    if (!text.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      await apiClient.post(
        parentCommentId
          ? `/blogs/${id}/comments/${parentCommentId}/reply`
          : `/blogs/${id}/comments`,
        { text },
      );
      await loadBlog();
      setCommentText("");
      setReplyText("");
      setReplyFor(null);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (error && !blog)
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <Alert severity="error">{error}</Alert>
      </div>
    );
  if (loading || loadedId !== id)
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <Skeleton height={50} />
        <Skeleton height={180} />
      </div>
    );
  if (!blog)
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#111827]">Blog not found</h1>
        <Link to="/" className="inline-block mt-4 text-[#2563EB]">
          Back home
        </Link>
      </div>
    );

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-semibold text-[#2563EB]">
        <ArrowBackIcon fontSize="small" /> Back to posts
      </Link>
      <h1 className="mt-6 text-3xl sm:text-4xl font-extrabold text-[#111827]">
        {blog.title}
      </h1>
      <p className="mt-3 text-sm text-[#4B5563]">
        By {blog.author?.fullName || blog.author?.email || "Anonymous"}
      </p>
      {blog.image && (
        <img
          src={blog.image}
          alt=""
          className="mt-8 w-full max-h-96 object-cover rounded-2xl"
        />
      )}
      <div
        className="blog-rich-content mt-8 leading-8 text-[#4B5563]"
        dangerouslySetInnerHTML={{
          __html: DOMPurify.sanitize(blog.description || ""),
        }}
      />
      {error && (
        <Alert severity="error" sx={{ mt: 4 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}
      <div className="mt-8 flex items-center gap-3 border-y border-gray-200 py-4">
        <Button
          onClick={toggleLike}
          startIcon={blog.likedByMe ? <FavoriteIcon /> : <FavoriteBorderIcon />}
          sx={{
            textTransform: "none",
            color: blog.likedByMe ? "#2563EB" : "#4B5563",
          }}
        >
          {blog.likeCount || 0} {blog.likeCount === 1 ? "Like" : "Likes"}
        </Button>
        <span className="text-sm text-[#4B5563]">
          {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
        </span>
      </div>
      <section className="mt-8">
        <h2 className="text-2xl font-bold text-[#111827]">Comments</h2>
        <div className="mt-4 flex gap-2">
          <TextField
            fullWidth
            size="small"
            value={commentText}
            onChange={(event) => setCommentText(event.target.value)}
            placeholder={
              isAuthenticated ? "Join the conversation..." : "Log in to comment"
            }
            disabled={!isAuthenticated}
          />
          <IconButton
            color="primary"
            onClick={() => submitComment()}
            disabled={!isAuthenticated || submitting || !commentText.trim()}
            aria-label="send comment"
          >
            <SendIcon />
          </IconButton>
        </div>
        {!isAuthenticated && (
          <button
            type="button"
            onClick={requireLogin}
            className="mt-2 text-sm font-semibold text-[#2563EB]"
          >
            Log in to join the conversation
          </button>
        )}
        <div className="mt-6 space-y-4">
          {rootComments.length ? (
            rootComments.map((comment) => (
              <CommentItem
                key={idOf(comment)}
                comment={comment}
                replies={repliesFor(idOf(comment))}
                onReply={(commentId) => {
                  setReplyFor(replyFor === commentId ? null : commentId);
                  setReplyText("");
                }}
                replyFor={replyFor}
                replyText={replyText}
                setReplyText={setReplyText}
                submitReply={submitComment}
                submitting={submitting}
                isAuthenticated={isAuthenticated}
              />
            ))
          ) : (
            <p className="mt-5 text-sm text-[#4B5563]">
              No comments yet. Start the conversation.
            </p>
          )}
        </div>
      </section>
    </article>
  );
}

export { BlogDetail };
