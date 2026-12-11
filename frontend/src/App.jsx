import { Link, Route, Routes } from "react-router";
import { Home } from "./components/Home.jsx";
import { Blog } from "./components/Blog.jsx";
import { BlogDetail } from "./components/BlogDetail.jsx";
import { About } from "./components/About.jsx";
import { Contact } from "./components/Contact.jsx";
import { Login } from "./components/Login.jsx";
import { SignUp } from "./components/SignUp.jsx";
import { Box, Link as MuiLink, Typography } from "@mui/material";

function NotFound() {
  return (
    <Box sx={{ maxWidth: 1152, mx: "auto", px: 2, py: 10, textAlign: "center" }}>
      <Typography variant="h3" sx={{ fontWeight: 800, color: "#111827" }}>Page not found</Typography>
      <MuiLink component={Link} to="/" sx={{ display: "inline-block", mt: 2 }}>
        Back home
      </MuiLink>
    </Box>
  );
}
function LegalPage({ title }) {
  return (
    <Box sx={{ maxWidth: 768, mx: "auto", px: { xs: 2, sm: 3 }, py: 7 }}>
      <Typography variant="h3" sx={{ fontWeight: 800, color: "#111827" }}>{title}</Typography>
      <Typography sx={{ mt: 2, color: "#4B5563" }}>
        This page is being prepared. Please contact us if you have questions.
      </Typography>
    </Box>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:id" element={<BlogDetail />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/privacy" element={<LegalPage title="Privacy" />} />
      <Route path="/terms" element={<LegalPage title="Terms" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
