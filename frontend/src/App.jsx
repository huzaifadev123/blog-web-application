import { Link, Route, Routes } from "react-router";
import { Home } from "./components/Home.jsx";
import { Blog } from "./components/Blog.jsx";
import { BlogDetail } from "./components/BlogDetail.jsx";
import { About } from "./components/About.jsx";
import { Contact } from "./components/Contact.jsx";
import { Login } from "./components/Login.jsx";
import { SignUp } from "./components/SignUp.jsx";

function NotFound() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-20 text-center">
      <h1 className="text-3xl font-extrabold text-[#111827]">Page not found</h1>
      <Link to="/" className="inline-block mt-4 text-[#2563EB]">
        Back home
      </Link>
    </div>
  );
}
function LegalPage({ title }) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <h1 className="text-3xl font-extrabold text-[#111827]">{title}</h1>
      <p className="mt-4 text-[#4B5563]">
        This page is being prepared. Please contact us if you have questions.
      </p>
    </div>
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
