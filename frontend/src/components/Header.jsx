import { useState } from "react";
import { AuthDialog } from "./AuthDialog";
import { useAuth } from "../context/AuthContext";

function Header() {
  const { user, logout } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  const openAuth = (mode) => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#F8F9FA]/90 backdrop-blur-md border-b border-gray-200">
        <nav className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a
            href="/"
            className="font-extrabold text-2xl tracking-tight text-[#111827] hover:opacity-80"
          >
            My Blog<span className="text-[#2563EB]">.</span>
          </a>

          <div className="flex items-center gap-4 sm:gap-8">
            <ul className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium text-[#4B5563]">
              <li><a href="/" className="hover:text-[#111827]">Home</a></li>
              <li><a href="/blog" className="hover:text-[#111827]">Blog</a></li>
              <li><a href="/about" className="hover:text-[#111827]">About</a></li>
              <li><a href="/contact" className="hover:text-[#111827]">Contact</a></li>
            </ul>

            {/* ── Auth area ───────────────────────────────── */}
            {user ? (
              <div className="flex items-center gap-2 sm:gap-3">
                <span className="hidden sm:inline text-sm font-medium text-[#111827]">
                  Hi, {user.fullName}
                </span>
                <button
                  onClick={logout}
                  className="px-3 sm:px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1d4ed8] rounded-lg transition-colors"
                >
                  Log out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1 sm:gap-3">
                <button
                  onClick={() => openAuth("login")}
                  className="px-3 sm:px-4 py-2 text-sm font-medium text-[#4B5563] hover:text-[#111827]"
                >
                  Log in
                </button>
                <button
                  onClick={() => openAuth("signup")}
                  className="px-3 sm:px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1d4ed8] rounded-lg"
                >
                  Sign up
                </button>
              </div>
            )}
          </div>
        </nav>
      </header>

      <AuthDialog
        open={authOpen}
        mode={authMode}
        onClose={() => setAuthOpen(false)}
        onSwitchMode={setAuthMode}
      />
    </>
  );
}

export { Header };