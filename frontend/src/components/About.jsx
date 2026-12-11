import { Link } from "react-router";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import FavoriteBorderOutlinedIcon from "@mui/icons-material/FavoriteBorderOutlined";
import { Box, Button, Typography } from "@mui/material";

function About() {
  return (
    <Box sx={{ maxWidth: 1152, mx: "auto", px: { xs: 2, sm: 3 }, py: { xs: 7, sm: 10 } }}>
      <Box component="section" sx={{ maxWidth: 672 }}>
        <Typography variant="overline" sx={{ fontWeight: 600, letterSpacing: "0.1em", color: "#2563EB" }}>
          About us
        </Typography>
        <Typography variant="h2" sx={{ mt: 1.5, fontSize: { xs: "2rem", sm: "3rem" }, fontWeight: 800, lineHeight: 1.2, color: "#111827" }}>
          A simple place to share ideas and stories.
        </Typography>
        <Typography sx={{ mt: 2.5, fontSize: { sm: "1.125rem" }, lineHeight: 2, color: "#4B5563" }}>
          My Blog is a clean space for curious people to publish, read, and
          discuss practical thoughts on design, technology, and everyday
          creativity.
        </Typography>
        <Button component={Link} to="/blog" variant="contained" sx={{ mt: 3.5, px: 2.5, py: 1.25, textTransform: "none", fontWeight: 600 }}>
          Explore the blog
        </Button>
      </Box>

      <Box component="section" sx={{ mt: 7, display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" } }}>
        {[{ icon: <EditOutlinedIcon />, title: "Write freely", text: "Share useful lessons, personal stories, and ideas worth exploring." }, { icon: <GroupsOutlinedIcon />, title: "Build community", text: "Join thoughtful conversations and learn from other perspectives." }, { icon: <FavoriteBorderOutlinedIcon />, title: "Stay useful", text: "Keep the experience focused, friendly, and accessible for everyone." }].map(({ icon, title, text }) => <Box key={title} sx={{ border: "1px solid #e5e7eb", borderRadius: 3, bgcolor: "white", p: 3 }}>
          <Box sx={{ color: "#2563EB" }}>{icon}</Box>
          <Typography variant="h6" sx={{ mt: 2, fontWeight: 700, color: "#111827" }}>{title}</Typography>
          <Typography variant="body2" sx={{ mt: 1, lineHeight: 1.5, color: "#4B5563" }}>
            {text}
          </Typography>
        </Box>)}
      </Box>
    </Box>
  );
}

export { About };
