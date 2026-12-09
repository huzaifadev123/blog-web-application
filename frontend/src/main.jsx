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
  palette: { primary: { main: "#2563EB" }, background: { default: "#F8F9FA" } },
  typography: { fontFamily: "Inter, system-ui, sans-serif" },
  shape: { borderRadius: 10 },
});

createRoot(document.getElementById("root")).render(<StrictMode><ThemeProvider theme={theme}><CssBaseline /><AuthProvider><BrowserRouter><div className="flex flex-col min-h-screen"><Header /><main className="flex-1"><App /></main><Footer /></div></BrowserRouter></AuthProvider></ThemeProvider></StrictMode>);
