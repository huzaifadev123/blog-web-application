import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import "./index.css";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

const theme = createTheme({
  palette: { primary: { main: "#2563EB" }, background: { default: "#F8F9FA" } },
  typography: { fontFamily: "Inter, system-ui, sans-serif" },
  shape: { borderRadius: 10 },
});

createRoot(document.getElementById("root")).render(<StrictMode><ThemeProvider theme={theme}><CssBaseline /><AuthProvider><App /></AuthProvider></ThemeProvider></StrictMode>);
