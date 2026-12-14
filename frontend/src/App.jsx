import { lazy, Suspense } from "react";
import { Link, Route, Routes } from "react-router";
import {
  Box,
  Link as MuiLink,
  Skeleton,
  Typography,
} from "@mui/material";

const Home = lazy(() =>
  import("./components/Home.jsx").then((module) => ({ default: module.Home })),
);
const Blog = lazy(() =>
  import("./components/Blog.jsx").then((module) => ({ default: module.Blog })),
);
const BlogDetail = lazy(() =>
  import("./components/BlogDetail.jsx").then((module) => ({
    default: module.BlogDetail,
  })),
);
const About = lazy(() =>
  import("./components/About.jsx").then((module) => ({
    default: module.About,
  })),
);
const Contact = lazy(() =>
  import("./components/Contact.jsx").then((module) => ({
    default: module.Contact,
  })),
);
const Login = lazy(() =>
  import("./components/Login.jsx").then((module) => ({
    default: module.Login,
  })),
);
const SignUp = lazy(() =>
  import("./components/SignUp.jsx").then((module) => ({
    default: module.SignUp,
  })),
);
const Profile = lazy(() =>
  import("./components/Profile.jsx").then((module) => ({
    default: module.Profile,
  })),
);

function PageLoading() {
  return (
    <Box sx={{ maxWidth: 1152, mx: "auto", px: 3, py: 8 }}>
      <Skeleton width="35%" height={48} />
      <Skeleton height={180} />
    </Box>
  );
}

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
    <Suspense fallback={<PageLoading />}>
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
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default App;
