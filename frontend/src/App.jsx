import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router";
import { Home } from "./components/Home.jsx";
import { Blog } from "./components/Blog.jsx";
import { BlogDetail } from "./components/BlogDetail.jsx";
import { About } from "./components/About.jsx";
import { Contact } from "./components/Contact.jsx";
import { Header } from "./components/Header.jsx";
import { Footer } from "./components/Footer.jsx";

function NotFound() { return <div className="max-w-6xl mx-auto px-4 py-20 text-center"><h1 className="text-3xl font-extrabold text-[#111827]">Page not found</h1><Link to="/" className="inline-block mt-4 text-[#2563EB]">Back home</Link></div>; }

function App() {
  return <BrowserRouter><div className="flex flex-col min-h-screen"><Header /><main className="flex-1"><Routes><Route path="/" element={<Home />} /><Route path="/blog" element={<Blog />} /><Route path="/blog/:id" element={<BlogDetail />} /><Route path="/about" element={<About />} /><Route path="/contact" element={<Contact />} /><Route path="*" element={<NotFound />} /><Route path="/login" element={<Navigate to="/" replace />} /><Route path="/signup" element={<Navigate to="/" replace />} /></Routes></main><Footer /></div></BrowserRouter>;
}

export default App;
