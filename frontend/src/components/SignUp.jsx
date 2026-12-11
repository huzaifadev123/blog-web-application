import { useState } from "react";
import { useNavigate } from "react-router";
import { AuthDialog } from "./AuthDialog.jsx";
import { Box, Typography } from "@mui/material";

function SignUp() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(true);
  const close = () => {
    setOpen(false);
    navigate("/");
  };
  return (
    <>
      <Box sx={{ maxWidth: 1152, mx: "auto", px: 2, py: 8, textAlign: "center" }}><Typography variant="h3" sx={{ fontWeight: 800, color: "#111827" }}>
          Create your account
        </Typography><Typography sx={{ mt: 1, color: "#4B5563" }}>
          Join My Blog and start reading today.
        </Typography></Box>
      <AuthDialog
        open={open}
        mode="signup"
        onClose={close}
        onSwitchMode={(mode) =>
          navigate(mode === "signup" ? "/signup" : "/login")
        }
      />
    </>
  );
}

export { SignUp };
