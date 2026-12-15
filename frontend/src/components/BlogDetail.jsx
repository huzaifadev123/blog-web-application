import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Link as MuiLink,
  Skeleton,
  TextField,
  Typography,
} from "@mui/material";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ReplyIcon from "@mui/icons-material/Reply";
import SendIcon from "@mui/icons-material/Send";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CloseIcon from "@mui/icons-material/Close";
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
    <Box
      sx={{
        border: "1px solid #e5e7eb",
        borderRadius: 3,
        bgcolor: "white",
        p: 2,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 1.5,
        }}
      >
        <div>
          <Typography
            variant="body2"
            sx={{ fontWeight: 600, color: "#111827" }}
          >
            {author}
          </Typography>
          <Typography
            variant="caption"
            sx={{ mt: 0.5, display: "block", color: "#4B5563" }}
          >
            {comment.createdAt
              ? new Date(comment.createdAt).toLocaleString()
              : "Just now"}
          </Typography>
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
      </Box>
      <Typography
        variant="body2"
        sx={{
          mt: 1.5,
          lineHeight: 1.5,
          color: "#4B5563",
          whiteSpace: "pre-wrap",
        }}
      >
        {comment.text}
      </Typography>
      {replyFor === idOf(comment) && (
        <Box sx={{ mt: 2, display: "flex", gap: 1 }}>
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
        </Box>
      )}
      {replies.length > 0 && (
        <Box
          sx={{
            mt: 2,
            ml: { xs: 2, sm: 4 },
            display: "grid",
            gap: 1.5,
            borderLeft: "2px solid #f3f4f6",
            pl: 2,
          }}
        >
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
        </Box>
      )}
    </Box>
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
  const [commentError, setCommentError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [imageSelection, setImageSelection] = useState({ id, index: 0 });
  const [isImageHovered, setIsImageHovered] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [isGalleryHovered, setIsGalleryHovered] = useState(false);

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
  const activeImageIndex = imageSelection.id === id ? imageSelection.index : 0;
  const images = blog?.images?.length
    ? blog.images
    : blog?.image
      ? [blog.image]
      : [];
  const activeImage = images[activeImageIndex] || images[0];
  useEffect(() => {
    if (!isImageHovered || images.length < 2) return undefined;

    const timer = window.setInterval(() => {
      setImageSelection((current) => {
        const currentIndex = current.id === id ? current.index : 0;
        return { id, index: (currentIndex + 1) % images.length };
      });
    }, 1500);

    return () => window.clearInterval(timer);
  }, [id, images.length, isImageHovered]);
  useEffect(() => {
    if (!galleryOpen || !isGalleryHovered || images.length < 2) return undefined;

    const timer = window.setInterval(() => {
      setImageSelection((current) => {
        const currentIndex = current.id === id ? current.index : 0;
        return { id, index: (currentIndex + 1) % images.length };
      });
    }, 1500);

    return () => window.clearInterval(timer);
  }, [galleryOpen, id, images.length, isGalleryHovered]);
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
    if (!isAuthenticated) {
      setCommentError("Please log in before submitting a comment.");
      setError("");
      return;
    }
    const text = parentCommentId ? replyText : commentText;
    if (!text.trim()) return;
    setCommentError("");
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
      <Box sx={{ maxWidth: 768, mx: "auto", px: 2, py: 8 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  if (loading || loadedId !== id)
    return (
      <Box sx={{ maxWidth: 768, mx: "auto", px: 2, py: 8 }}>
        <Skeleton height={50} />
        <Skeleton height={180} />
      </Box>
    );
  if (!blog)
    return (
      <Box
        sx={{ maxWidth: 768, mx: "auto", px: 2, py: 8, textAlign: "center" }}
      >
        <Typography variant="h4" sx={{ fontWeight: 700, color: "#111827" }}>
          Blog not found
        </Typography>
        <MuiLink
          component={Link}
          to="/"
          sx={{ display: "inline-block", mt: 2 }}
        >
          Back home
        </MuiLink>
      </Box>
    );

  return (
    <Box
      component="article"
      sx={{ maxWidth: 768, mx: "auto", px: { xs: 2, sm: 3 }, py: 7 }}
    >
      <MuiLink
        component={Link}
        to="/"
        sx={{
          display: "inline-flex",
          alignItems: "center",
          gap: 0.5,
          fontSize: "0.875rem",
          fontWeight: 600,
        }}
      >
        <ArrowBackIcon fontSize="small" /> Back to posts
      </MuiLink>
      <Typography
        variant="h1"
        sx={{
          mt: 3,
          fontSize: { xs: "2rem", sm: "2.25rem" },
          fontWeight: 800,
          color: "#111827",
        }}
      >
        {blog.title}
      </Typography>
      <Typography variant="body2" sx={{ mt: 1.5, color: "#4B5563" }}>
        By {blog.author?.fullName || blog.author?.email || "Anonymous"}
      </Typography>
      {activeImage && (
        <Box sx={{ mt: 4 }}>
          <Box
            component="button"
            type="button"
            aria-label={`Open image gallery. Showing image ${activeImageIndex + 1} of ${images.length}`}
            onClick={() => setGalleryOpen(true)}
            sx={{
              display: "grid",
              placeItems: "center",
              width: "100%",
              height: { xs: 300, sm: 440 },
              overflow: "hidden",
              borderRadius: 2,
              bgcolor: "#f8fafc",
              border: 0,
              p: 0,
              cursor: "zoom-in",
            }}
            onMouseEnter={() => setIsImageHovered(true)}
            onMouseLeave={() => setIsImageHovered(false)}
          >
            <img
              src={activeImage}
              alt={`${blog.title} image ${activeImageIndex + 1}`}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
              }}
            />
          </Box>
          {images.length > 1 && (
            <Box
              role="group"
              aria-label="Choose blog image"
              sx={{
                mt: 1.5,
                display: "flex",
                gap: 1,
                overflowX: "auto",
                pb: 1,
              }}
            >
              {images.map((image, index) => (
                <Box
                  key={`${image}-${index}`}
                  component="button"
                  type="button"
                  aria-label={`Show image ${index + 1}`}
                  aria-pressed={index === activeImageIndex}
                  onClick={() => {
                    setImageSelection({ id, index });
                    setGalleryOpen(true);
                  }}
                  sx={{
                    flex: "0 0 64px",
                    width: 64,
                    height: 64,
                    p: 0.5,
                    overflow: "hidden",
                    border: "2px solid",
                    borderColor:
                      index === activeImageIndex ? "primary.main" : "#e5e7eb",
                    borderRadius: 1.5,
                    bgcolor: "white",
                    cursor: "pointer",
                  }}
                >
                  <img
                    src={image}
                    alt=""
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      borderRadius: 4,
                    }}
                  />
                </Box>
              ))}
            </Box>
          )}
        </Box>
      )}
      <Dialog
        open={galleryOpen}
        onClose={() => {
          setGalleryOpen(false);
          setIsGalleryHovered(false);
        }}
        fullWidth
        maxWidth="md"
        aria-labelledby="blog-image-gallery-title"
        slotProps={{
          paper: {
            onMouseEnter: () => setIsGalleryHovered(true),
            onMouseLeave: () => setIsGalleryHovered(false),
          },
        }}
      >
        <DialogTitle
          id="blog-image-gallery-title"
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Typography component="span" sx={{ fontWeight: 700 }}>
            {blog.title} - Images
          </Typography>
          <IconButton
            aria-label="Close image gallery"
            onClick={() => {
              setGalleryOpen(false);
              setIsGalleryHovered(false);
            }}
            size="small"
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pb: 3 }}>
          {activeImage && (
            <Box
              sx={{
                display: "grid",
                placeItems: "center",
                width: "100%",
                height: { xs: 280, sm: 460 },
                overflow: "hidden",
                borderRadius: 2,
                bgcolor: "#f8fafc",
              }}
            >
              <img
                src={activeImage}
                alt={`${blog.title} gallery image ${activeImageIndex + 1}`}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                }}
              />
            </Box>
          )}
          {images.length > 1 && (
            <Box
              role="group"
              aria-label="All post images"
              sx={{
                mt: 2,
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(72px, 1fr))",
                gap: 1,
              }}
            >
              {images.map((image, index) => (
                <Box
                  key={`gallery-${image}-${index}`}
                  component="button"
                  type="button"
                  aria-label={`Show gallery image ${index + 1}`}
                  aria-pressed={index === activeImageIndex}
                  onClick={() => setImageSelection({ id, index })}
                  sx={{
                    height: 72,
                    p: 0.5,
                    overflow: "hidden",
                    border: "2px solid",
                    borderColor:
                      index === activeImageIndex ? "primary.main" : "#e5e7eb",
                    borderRadius: 1.5,
                    bgcolor: "white",
                    cursor: "pointer",
                  }}
                >
                  <img
                    src={image}
                    alt=""
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      borderRadius: 4,
                    }}
                  />
                </Box>
              ))}
            </Box>
          )}
        </DialogContent>
      </Dialog>
      <div
        data-rich-content
        style={{ marginTop: 32, lineHeight: 2, color: "#4B5563" }}
        dangerouslySetInnerHTML={{
          __html: DOMPurify.sanitize(blog.description || ""),
        }}
      />
      {error && (
        <Alert severity="error" sx={{ mt: 4 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}
      <Box
        sx={{
          mt: 4,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          borderTop: "1px solid #e5e7eb",
          borderBottom: "1px solid #e5e7eb",
          py: 2,
        }}
      >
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
        <Typography variant="body2" sx={{ color: "#4B5563" }}>
          {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
        </Typography>
      </Box>
      <Box component="section" sx={{ mt: 4 }}>
        <Typography
          variant="h4"
          sx={{ fontSize: "2rem", fontWeight: 700, color: "#111827" }}
        >
          Comments
        </Typography>
        <Box sx={{ mt: 2, display: "flex", gap: 1 }}>
          <TextField
            fullWidth
            size="small"
            value={commentText}
            error={Boolean(commentError)}
            helperText={commentError}
            onChange={(event) => {
              setCommentText(event.target.value);
              setCommentError("");
              setError("");
            }}
            placeholder={
              isAuthenticated
                ? "Join the conversation..."
                : "Write a comment..."
            }
          />
          <IconButton
            color="primary"
            onClick={() => submitComment()}
            disabled={submitting || !commentText.trim()}
            aria-label="send comment"
          >
            <SendIcon />
          </IconButton>
        </Box>
        {!isAuthenticated && (
          <button
            type="button"
            onClick={requireLogin}
            style={{
              marginTop: 8,
              fontSize: "0.875rem",
              fontWeight: 600,
              color: "#2563EB",
              background: "none",
              border: 0,
              padding: 0,
            }}
          >
            Log in to join the conversation
          </button>
        )}
        <Box sx={{ mt: 3, display: "grid", gap: 2 }}>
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
            <Typography
              sx={{ mt: 2.5, fontSize: "0.875rem", color: "#4B5563" }}
            >
              No comments yet. Start the conversation.
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
}

export { BlogDetail };
