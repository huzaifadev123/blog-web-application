import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { apiClient } from "../api/apiClient.js";
import { useAuth } from "../context/AuthContext.jsx";

function AuthDialog({ open, mode, onClose, onSwitchMode }) {
  const { login } = useAuth();
  const isSignup = mode === "signup";
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    setError("");
    setFieldErrors({ ...fieldErrors, [event.target.name]: "" });
  };
  const handleClose = () => {
    setForm({ name: "", email: "", password: "" });
    setError("");
    setFieldErrors({});
    setShowPassword(false);
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.email || !form.password || (isSignup && !form.name)) {
      setError("Please fill in all fields.");
      return;
    }
    setIsSubmitting(true);
    setError("");
    setFieldErrors({});
    try {
      const result = await apiClient.post(
        `/auth/${isSignup ? "register" : "login"}`,
        isSignup
          ? { fullName: form.name, email: form.email, password: form.password }
          : { email: form.email, password: form.password },
      );
      let returnedUser = result.data?.user;
      let accessToken = result.data?.accessToken;
      if (isSignup && !accessToken) {
        const loginResult = await apiClient.post("/auth/login", {
          email: form.email,
          password: form.password,
        });
        returnedUser = loginResult.data?.user || returnedUser;
        accessToken = loginResult.data?.accessToken;
      }
      if (!accessToken)
        throw new Error("Authentication token was not returned by the server.");
      login(
        returnedUser || {
          fullName: form.name || form.email.split("@")[0],
          email: form.email,
        },
        accessToken,
      );
      handleClose();
    } catch (requestError) {
      setError(requestError.message || "Unable to connect to the server.");
      const nextFieldErrors = {};
      (requestError.errors || []).forEach(({ field, message }) => {
        nextFieldErrors[field === "fullName" ? "name" : field] = message;
      });
      setFieldErrors(nextFieldErrors);
    } finally {
      setIsSubmitting(false);
    }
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
              error={Boolean(fieldErrors.name)}
              helperText={fieldErrors.name}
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
            error={Boolean(fieldErrors.email)}
            helperText={fieldErrors.email}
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
            error={Boolean(fieldErrors.password)}
            helperText={fieldErrors.password}
            fullWidth
            size="small"
            slotProps={{
              input: {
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
              },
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
            onClick={() => {
              setError("");
              setFieldErrors({});
              onSwitchMode(isSignup ? "login" : "signup");
            }}
            size="small"
            sx={{ textTransform: "none", fontWeight: 600, p: 0, minWidth: 0 }}
          >
            {isSignup ? "Log in" : "Sign up"}
          </Button>
        </Typography>
      </DialogContent>
    </Dialog>
  );
}

export { AuthDialog };
