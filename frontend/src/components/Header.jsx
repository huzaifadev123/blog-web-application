import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Drawer, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import MenuIcon from "@mui/icons-material/Menu";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import { AuthDialog } from "./AuthDialog.jsx";
import { useAuth } from "../context/AuthContext.jsx";

function Header() {
  const { user, logout } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [mobileOpen, setMobileOpen] = useState(false);

  const openAuth = (mode) => {
    setAuthMode(mode);
    setAuthOpen(true);
    setMobileOpen(false);
  };
  useEffect(() => {
    const handler = (event) => openAuth(event.detail?.mode || "login");
    window.addEventListener("open-auth", handler);
    return () => window.removeEventListener("open-auth", handler);
  }, []);

  const links = [
    ["Home", "/"],
    ["Blog", "/blog"],
    ["About", "/about"],
    ["Contact", "/contact"],
    ...(user?.role === "owner" ? [["Dashboard", "/blog"]] : []),
  ];

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-[#F8F9FA]/90 backdrop-blur-md">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            to="/"
            className="text-xl font-extrabold tracking-tight text-[#111827] hover:opacity-80 sm:text-2xl"
          >
            My Blog<span className="text-[#2563EB]">.</span>
          </Link>
          <div className="hidden items-center gap-4 md:flex lg:gap-8">
            <ul className="flex items-center gap-6 text-sm font-medium text-[#4B5563] lg:gap-8">
              {links.map(([label, to]) => (
                <li key={label}>
                  <Link to={to} className="hover:text-[#111827]">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            {user ? (
              <div className="flex items-center gap-2 lg:gap-3">
                <span className="hidden max-w-40 truncate text-sm font-medium text-[#111827] lg:inline">
                  Hi, {user.fullName}
                </span>
                <button
                  onClick={logout}
                  className="rounded-lg bg-[#2563EB] px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1d4ed8]"
                >
                  Log out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1 lg:gap-3">
                <button
                  onClick={() => openAuth("login")}
                  className="px-3 py-2 text-sm font-medium text-[#4B5563] hover:text-[#111827]"
                >
                  Log in
                </button>
                <button
                  onClick={() => openAuth("signup")}
                  className="rounded-lg bg-[#2563EB] px-3 py-2 text-sm font-semibold text-white hover:bg-[#1d4ed8]"
                >
                  Sign up
                </button>
              </div>
            )}
          </div>
         <div className="sm:hidden md:hidden">
           <IconButton
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
          >
            <MenuIcon />
          </IconButton>
         </div>
        </nav>
      </header>
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{ className: "w-[min(86vw,320px)]" }}
      >
        <div
          className="flex h-full flex-col p-5"
          role="navigation"
          aria-label="Mobile navigation"
        >
          <div className="flex items-center justify-between border-b border-gray-200 pb-4">
            <span className="text-lg font-extrabold text-[#111827]">Menu</span>
            <IconButton
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
            >
              <CloseIcon />
            </IconButton>
          </div>
          <div className="flex flex-col gap-1 py-5">
            {links.map(([label, to]) => (
              <Link
                key={label}
                to={to}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-3 text-base font-medium text-[#374151] hover:bg-blue-50 hover:text-[#2563EB]"
              >
                {label}
              </Link>
            ))}
          </div>
          <div className="mt-auto border-t border-gray-200 pt-5">
            {user ? (
              <button
                onClick={() => {
                  logout();
                  setMobileOpen(false);
                }}
                className="flex w-full items-center justify-center rounded-lg bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white"
              >
                <span>Log out</span>
              </button>
            ) : (
              <div className="grid gap-2">
                <button
                  onClick={() => openAuth("login")}
                  className="rounded-lg border border-gray-300 px-4 py-3 text-sm font-semibold text-[#374151]"
                >
                  Log in
                </button>
                <button
                  onClick={() => openAuth("signup")}
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white"
                >
                  <AddCircleOutlineIcon fontSize="small" /> Sign up
                </button>
              </div>
            )}
          </div>
        </div>
      </Drawer>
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
