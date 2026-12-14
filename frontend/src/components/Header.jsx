import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router";
import { Box, Button, Drawer, IconButton, Typography } from "@mui/material";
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
    ...(user ? [["Profile", "/profile"]] : []),
    ...(user?.role === "owner" ? [["Dashboard", "/blog"]] : []),
  ];

  return (
    <>
      <Box
        component="header"
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          borderBottom: "1px solid #e5e7eb",
          bgcolor: "rgba(255,255,255,.88)",
          backdropFilter: "blur(16px)",
        }}
      >
        <Box
          component="nav"
          sx={{
            mx: "auto",
            display: "flex",
            height: { xs: 64, md: 76 },
            maxWidth: 1200,
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.5,
            px: { xs: 2, sm: 3 },
          }}
        >
          <Link
            to="/"
            style={{
              fontSize: "clamp(1.25rem, 3vw, 1.4rem)",
              fontWeight: 800,
              letterSpacing: "-0.045em",
              color: "#17231f",
              textDecoration: "none",
            }}
          >
            My Blog<span style={{ color: "#2563EB" }}>.</span>
          </Link>
          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              alignItems: "center",
              gap: { md: 2, lg: 4 },
            }}
          >
            <Box
              component="ul"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: { md: 1, lg: 1.5 },
                m: 0,
                p: 0,
                listStyle: "none",
                fontSize: "0.875rem",
                fontWeight: 500,
                color: "#66716d",
              }}
            >
              {links.map(([label, to]) => (
                <li key={label}>
                  <NavLink
                    to={to}
                    end={to === "/"}
                    className={({ isActive }) => isActive ? "nav-link is-active" : "nav-link"}
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
            </Box>
            {user ? (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: { xs: 1, lg: 1.5 },
                }}
              >
                <Typography
                  sx={{
                    display: { xs: "none", lg: "block" },
                    maxWidth: 160,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    color: "#25332d",
                  }}
                >
                  Hi, {user.fullName}
                </Typography>
                <Button
                  onClick={logout}
                  variant="contained"
                  size="small"
                  sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2, px: 2 }}
                >
                  Log out
                </Button>
              </Box>
            ) : (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: { xs: 0.5, lg: 1.5 },
                }}
              >
                <Button
                  onClick={() => openAuth("login")}
                  sx={{
                    px: 1.5,
                    textTransform: "none",
                    fontWeight: 500,
                    color: "#4B5563",
                  }}
                >
                  Log in
                </Button>
                <Button
                  onClick={() => openAuth("signup")}
                  variant="contained"
                  sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2, px: 2 }}
                >
                  Sign up
                </Button>
              </Box>
            )}
          </Box>
          <Box sx={{ display: { xs: "block", md: "none" } }}>
            <IconButton
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              sx={{ color: "#25332d" }}
            >
              <MenuIcon />
            </IconButton>
          </Box>
        </Box>
      </Box>
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{ sx: { width: "min(86vw, 340px)", bgcolor: "#fbfcfa" } }}
      >
        <Box
          sx={{
            display: "flex",
            height: "100%",
            flexDirection: "column",
            p: 2.5,
          }}
          role="navigation"
          aria-label="Mobile navigation"
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "1px solid #e4e9e5",
              pb: 2,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 800, color: "#17231f" }}>
              Menu
            </Typography>
            <IconButton
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
            >
              <CloseIcon />
            </IconButton>
          </Box>
          <Box
            sx={{ display: "flex", flexDirection: "column", gap: 0.5, py: 2.5 }}
          >
            {links.map(([label, to]) => (
              <NavLink
                key={label}
                to={to}
                end={to === "/"}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => isActive ? "mobile-nav-link is-active" : "mobile-nav-link"}
              >
                {label}
              </NavLink>
            ))}
          </Box>
          <Box sx={{ mt: "auto", borderTop: "1px solid #e5e7eb", pt: 2.5 }}>
            {user ? (
              <button
                onClick={() => {
                  logout();
                  setMobileOpen(false);
                }}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: 10,
                  background: "#2563EB",
                  color: "white",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  border: 0,
                  cursor: "pointer",
                }}
              >
                <span>Log out</span>
              </button>
            ) : (
              <Box sx={{ display: "grid", gap: 1 }}>
                <button
                  onClick={() => openAuth("login")}
                  style={{
                    borderRadius: 10,
                    border: "1px solid #d1d5db",
                    padding: "12px 16px",
                    background: "white",
                    color: "#374151",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Log in
                </button>
                <button
                  onClick={() => openAuth("signup")}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    borderRadius: 10,
                    background: "#2563EB",
                    padding: "12px 16px",
                    color: "white",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    border: 0,
                    cursor: "pointer",
                  }}
                >
                  <AddCircleOutlineIcon fontSize="small" /> Sign up
                </button>
              </Box>
            )}
          </Box>
        </Box>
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
