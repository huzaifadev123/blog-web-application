import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  Alert,
  Box,
  Button,
  Link as MuiLink,
  Skeleton,
  Typography,
} from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";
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

function BlogCard({ blog }) {
  const author = blog.author?.fullName || blog.author?.email || "Anonymous";
  const initials = author
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <MuiLink
      to={`/blog/${blog._id || blog.id}`}
      component={Link}
      className="story-card"
      aria-label={`Read ${blog.title}`}
    >
      <Box className="story-card-image">
        {(blog.images?.[0] || blog.image) ? (
          <img src={blog.images?.[0] || blog.image} alt="" loading="lazy" />
        ) : (
          <Box className="story-image-placeholder" aria-hidden="true">
            <AutoStoriesOutlinedIcon />
          </Box>
        )}
      </Box>
      <Box className="story-card-content">
        <Typography className="story-date">{relativeDate(blog.createdAt)}</Typography>
        <Typography component="h2" className="story-title">
          {blog.title}
        </Typography>
        <Typography component="p" className="story-excerpt">
          {plainText(blog.description)}
        </Typography>
        <Box className="story-author">
          <span className="story-avatar" aria-hidden="true">{initials}</span>
          <Typography component="span">{author}</Typography>
          <ArrowForwardRoundedIcon className="story-arrow" fontSize="small" />
        </Box>
      </Box>
    </MuiLink>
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
    <Box className="page-shell" sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, sm: 3 }, py: { xs: 4, md: 6 } }}>
      <Box component="section" className="home-hero">
        <Box className="home-hero-copy">
          <Typography component="p" className="eyebrow">
            <span className="eyebrow-dot" />
            A journal for curious minds
          </Typography>
          <Typography component="h1" className="home-hero-title">
            Stories that make you <span>think.</span>
          </Typography>
          <Typography component="p" className="home-hero-description">
            Thoughtful ideas, honest perspectives, and practical inspiration
            for wherever your curiosity takes you.
          </Typography>
          <Box className="home-hero-actions">
            <Button
              component={Link}
              to="/blog"
              variant="contained"
              endIcon={<ArrowForwardRoundedIcon />}
              size="large"
            >
              Explore stories
            </Button>
            <MuiLink component={Link} to="/about" className="hero-text-link">
              Get to know us
            </MuiLink>
          </Box>
        </Box>
        <Box className="home-hero-art" aria-hidden="true">
          <Box className="hero-art-orbit hero-art-orbit-outer" />
          <Box className="hero-art-orbit hero-art-orbit-inner" />
          <AutoStoriesOutlinedIcon className="hero-art-icon" />
          <Box className="hero-art-note">
            <span>THE GOOD READ</span>
            <strong>Ideas worth<br />passing on.</strong>
            <span className="hero-art-note-line" />
          </Box>
          <Typography component="span" className="hero-art-caption">
            Read a little. Think a lot.
          </Typography>
        </Box>
      </Box>

      <Box component="section" className="latest-section">
        <Box className="section-heading">
          <Box>
            <Typography component="p" className="eyebrow">FROM THE JOURNAL</Typography>
            <Typography component="h2" className="section-title">Latest stories</Typography>
            <Typography component="p" className="section-description">
              Fresh perspectives and ideas to carry with you.
            </Typography>
          </Box>
          <MuiLink component={Link} to="/blog" className="all-stories-link">
            View all stories <ArrowForwardRoundedIcon fontSize="small" />
          </MuiLink>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}
        {loading ? (
          <Box className="story-grid">
            {[1, 2, 3].map((item) => (
              <Box key={item} className="story-card story-card-loading">
                <Skeleton variant="rounded" height={190} />
                <Box sx={{ p: 2.5 }}>
                  <Skeleton width="30%" />
                  <Skeleton height={36} />
                  <Skeleton />
                  <Skeleton width="75%" />
                </Box>
              </Box>
            ))}
          </Box>
        ) : blogs.length ? (
          <Box className="story-grid">
            {blogs.slice(0, 3).map((blog) => (
              <BlogCard key={blog._id || blog.id} blog={blog} />
            ))}
          </Box>
        ) : (
          <Box className="empty-stories">
            <AutoStoriesOutlinedIcon />
            <Typography component="h3">The first story is yours.</Typography>
            <Typography component="p">
              There are no posts just yet. Start a conversation by sharing an idea.
            </Typography>
            <Button component={Link} to="/blog" variant="outlined" endIcon={<ArrowForwardRoundedIcon />}>
              Visit the blog
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );
}

export { Home };
