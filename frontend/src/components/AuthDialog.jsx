import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Typography,
  IconButton,
  InputAdornment,
  Divider,
  Box,
  Alert,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { useAuth } from "../context/AuthContext";

function AuthDialog({ open, mode, onClose, onSwitchMode }) {
  const { login } = useAuth();
  // ...existing state...

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password || (isSignup && !form.name)) {
      setError("Please fill in all fields.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    const API = import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";

    try {
      const response = await fetch(
        `${API}/auth/${isSignup ? "register" : "login"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(
            isSignup
              ? { fullName: form.name, email: form.email, password: form.password }
              : { email: form.email, password: form.password },
          ),
        },
      );
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Authentication failed. Please try again.");
      }

      // Extract whatever backend sent
      let returnedUser = result.data?.user ?? null;
      let accessToken = result.data?.accessToken ?? null;

      // If signup didn't return a token, auto-login to get one
      if (isSignup && !accessToken) {
        const loginRes = await fetch(`${API}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ email: form.email, password: form.password }),
        });
        const loginResult = await loginRes.json().catch(() => ({}));
        if (loginRes.ok) {
          accessToken = loginResult.data?.accessToken ?? null;
          returnedUser = loginResult.data?.user ?? returnedUser;
        }
      }

      // Fallbacks so UI always has something to show
      const userData = {
        fullName:
          returnedUser?.fullName ||
          form.name ||
          form.email.split("@")[0], // last-resort fallback
        email: returnedUser?.email || form.email,
      };

      login(userData, accessToken);
      onClose();
    } catch (requestError) {
      setError(requestError.message || "Unable to connect to the server.");
    } finally {
      setIsSubmitting(false);
    }

    const handleClose = () => {
    setForm({ name: "", email: "", password: "" });
    setError("");
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          pb: 1,
        }}
      >
        <Typography variant="h6" fontWeight={700}>
          {isSignup ? "Create your account" : "Welcome back"}
        </Typography>
        <IconButton onClick={handleClose} size="small" aria-label="close">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <Typography variant="body2" color="text.secondary" mb={2}>
          {isSignup
            ? "Join My Blog and start reading today."
            : "Log in to continue to My Blog."}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: "flex", flexDirection: "column", gap: 2 }}
        >
          {isSignup && (
            <TextField
              label="Full name"
              name="name"
              value={form.name}
              onChange={handleChange}
              fullWidth
              size="small"
              autoFocus
            />
          )}

          <TextField
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            fullWidth
            size="small"
            autoFocus={!isSignup}
          />

          <TextField
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            value={form.password}
            onChange={handleChange}
            fullWidth
            size="small"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                    size="small"
                  >
                    {showPassword ? (
                      <VisibilityOff fontSize="small" />
                    ) : (
                      <Visibility fontSize="small" />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={isSubmitting}
            sx={{ mt: 1, textTransform: "none", fontWeight: 600, py: 1 }}
          >
            {isSubmitting ? "Please wait…" : isSignup ? "Sign up" : "Log in"}
          </Button>
        </Box>

        <Divider sx={{ my: 2 }}>
          <Typography variant="caption" color="text.secondary">
            OR
          </Typography>
        </Divider>

        <Typography variant="body2" align="center" color="text.secondary">
          {isSignup ? "Already have an account? " : "Don't have an account? "}
          <Button
            onClick={() => onSwitchMode(isSignup ? "login" : "signup")}
            size="small"
            sx={{ textTransform: "none", fontWeight: 600, p: 0, minWidth: 0 }}
          >
            {isSignup ? "Log in" : "Sign up"}
          </Button>
        </Typography>
      </DialogContent>
    </Dialog>
  );
  };

  
}



export { AuthDialog };
