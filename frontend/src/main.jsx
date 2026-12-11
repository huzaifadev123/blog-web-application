import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { BrowserRouter } from "react-router";
import "./index.css";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { Header } from "./components/Header.jsx";
import { Footer } from "./components/Footer.jsx";

const theme = createTheme({
  palette: {
    primary: { main: "#2563EB", dark: "#1d4ed8", contrastText: "#ffffff" },
    background: { default: "#f7f8f6", paper: "#ffffff" },
    text: { primary: "#17231f", secondary: "#66716d" },
    divider: "#e5e9e6",
  },
  typography: {
    fontFamily: '"Inter", "Segoe UI", system-ui, sans-serif',
    button: { fontWeight: 600, letterSpacing: "-0.01em" },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 600,
          borderRadius: 10,
          letterSpacing: "-0.01em",
        },
      },
    },
    MuiLink: {
      styleOverrides: { root: { color: "#2563EB", textDecoration: "none" } },
    },
    MuiTextField: {
      defaultProps: { variant: "outlined" },
    },
  },
});

createRoot(document.getElementById("root")).render(<StrictMode><ThemeProvider theme={theme}><CssBaseline /><AuthProvider><BrowserRouter><div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}><Header /><main style={{ flex: 1 }}><App /></main><Footer /></div></BrowserRouter></AuthProvider></ThemeProvider></StrictMode>);
