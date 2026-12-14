import { useState } from "react";
import { useNavigate } from "react-router";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { apiClient } from "../api/apiClient.js";
import { useAuth } from "../context/AuthContext.jsx";
import { readProfileImage } from "../utils/profileImage.js";

const emptyForm = {
  fullName: "",
  email: "",
  password: "",
  phone: "",
  dob: "",
  profileImage: "",
};

function AuthDialog({ open, mode, onClose, onSwitchMode }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const isSignup = mode === "signup";
  const [isForgot, setIsForgot] = useState(false);
  const screen = isForgot ? "forgot" : mode;
  const [form, setForm] = useState(emptyForm);
  const [reset, setReset] = useState({ email: "", otp: "", newPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const change = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
    setFieldErrors((current) => ({ ...current, [name]: "" }));
  };
  const selectProfileImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const profileImage = await readProfileImage(file);
      setForm((current) => ({ ...current, profileImage }));
      setFieldErrors((current) => ({ ...current, profileImage: "" }));
      setError("");
    } catch (imageError) {
      setFieldErrors((current) => ({
        ...current,
        profileImage: imageError.message,
      }));
    }
  };
  const close = () => {
    setForm(emptyForm);
    setReset({ email: "", otp: "", newPassword: "" });
    setOtpSent(false);
    setError("");
    setNotice("");
    setFieldErrors({});
    setShowPassword(false);
    setIsForgot(false);
    onClose();
  };
  const switchScreen = (next) => {
    setIsForgot(next === "forgot");
    setError("");
    setNotice("");
    setFieldErrors({});
    if (next === "login" || next === "signup") onSwitchMode(next);
  };

  const submitAuth = async (event) => {
    event.preventDefault();
    if (
      !form.email ||
      !form.password ||
      (isSignup && (!form.fullName || !form.profileImage))
    ) {
      if (isSignup && !form.profileImage)
        setFieldErrors((current) => ({
          ...current,
          profileImage: "A profile image is required.",
        }));
      return setError("Please fill in all required fields.");
    }
    setIsSubmitting(true);
    setError("");
    setFieldErrors({});
    try {
      const result = await apiClient.post(
        `/auth/${isSignup ? "register" : "login"}`,
        isSignup
          ? { ...form, phone: form.phone.trim(), dob: form.dob || null }
          : { email: form.email, password: form.password },
      );
      let user = result.data?.user;
      let token = result.data?.accessToken;
      if (isSignup && !token) {
        const loggedIn = await apiClient.post("/auth/login", {
          email: form.email,
          password: form.password,
        });
        user = loggedIn.data?.user || user;
        token = loggedIn.data?.accessToken;
      }
      if (!token)
        throw new Error("Authentication token was not returned by the server.");
      login(
        user || {
          fullName: form.fullName || form.email.split("@")[0],
          email: form.email,
        },
        token,
      );
      close();
      navigate("/");
    } catch (requestError) {
      setError(requestError.message || "Unable to connect to the server.");
      const next = {};
      (requestError.errors || []).forEach(({ field, message }) => {
        next[field] = message;
      });
      setFieldErrors(next);
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitReset = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");
    setNotice("");
    try {
      if (!otpSent) {
        const result = await apiClient.post("/auth/forgot-password", {
          email: reset.email,
        });
        setOtpSent(true);
        setNotice(
          result.data?.developmentOtp
            ? `Development OTP: ${result.data.developmentOtp}`
            : result.message,
        );
      } else {
        await apiClient.post("/auth/reset-password", reset);
        setReset({ email: "", otp: "", newPassword: "" });
        setOtpSent(false);
        switchScreen("login");
      }
    } catch (requestError) {
      setError(requestError.message || "Unable to reset your password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const title =
    screen === "signup"
      ? "Create your account"
      : screen === "forgot"
        ? "Reset your password"
        : "Welcome back";
  const subtitle =
    screen === "signup"
      ? "Join My Blog and start reading today."
      : screen === "forgot"
        ? "Enter your email to reset your password."
        : "Log in to continue to My Blog.";
  return (
    <Dialog
      open={open}
      onClose={close}
      maxWidth={screen === "signup" ? "sm" : "xs"}
      fullWidth
    >
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          pb: 1,
        }}
      >
        <Box>
          <Typography variant="h6" fontWeight={700}>
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            {subtitle}
          </Typography>
        </Box>
        <IconButton onClick={close} size="small" aria-label="close">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        {screen === "forgot" ? (
          <Box component="form" onSubmit={submitReset} sx={{ mt: 1 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            {notice && (
              <Alert severity="success" sx={{ mb: 2 }}>
                {notice}
              </Alert>
            )}
            <Stack spacing={2}>
              <TextField
                label="Email"
                type="email"
                required
                fullWidth
                value={reset.email}
                disabled={otpSent}
                onChange={(e) => setReset({ ...reset, email: e.target.value })}
                size="small"
              />
              {otpSent && (
                <>
                  <TextField
                    label="OTP"
                    required
                    fullWidth
                    value={reset.otp}
                    onChange={(e) =>
                      setReset({ ...reset, otp: e.target.value })
                    }
                    size="small"
                  />
                  <TextField
                    label="New password"
                    type="password"
                    required
                    fullWidth
                    value={reset.newPassword}
                    onChange={(e) =>
                      setReset({ ...reset, newPassword: e.target.value })
                    }
                    size="small"
                  />
                </>
              )}
              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={isSubmitting}
                sx={{ mt: 1, textTransform: "none", fontWeight: 600, py: 1 }}
              >
                {isSubmitting
                  ? "Please wait…"
                  : otpSent
                    ? "Update password"
                    : "Send reset OTP"}
              </Button>
            </Stack>
            <Button
              onClick={() => switchScreen("login")}
              size="small"
              sx={{ mt: 2, textTransform: "none" }}
            >
              Back to login
            </Button>
          </Box>
        ) : (
          <Box component="form" onSubmit={submitAuth} sx={{ mt: 1 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            <Stack spacing={2}>
              {isSignup && (
                <>
                  <TextField
                    label="Full name"
                    name="fullName"
                    required
                    value={form.fullName}
                    onChange={change}
                    error={Boolean(fieldErrors.fullName)}
                    helperText={fieldErrors.fullName}
                    fullWidth
                    size="small"
                    autoFocus
                  />
                  <Box>
                    <Button
                      component="label"
                      variant="outlined"
                      sx={{ textTransform: "none" }}
                    >
                      Choose profile picture
                      <input
                        hidden
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={selectProfileImage}
                      />
                    </Button>
                    {form.profileImage && (
                      <Avatar
                        src={form.profileImage}
                        alt="Profile picture preview"
                        sx={{ mt: 1.5, width: 64, height: 64 }}
                      />
                    )}
                    <Typography
                      variant="caption"
                      color={fieldErrors.profileImage ? "error" : "text.secondary"}
                      display="block"
                      mt={0.5}
                    >
                      {fieldErrors.profileImage ||
                        "Required. JPEG, PNG, or WebP; up to 1 MiB."}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                      gap: 2,
                    }}
                  >
                    <TextField
                      label="Phone"
                      name="phone"
                      value={form.phone}
                      onChange={change}
                      error={Boolean(fieldErrors.phone)}
                      helperText={fieldErrors.phone}
                      fullWidth
                      size="small"
                    />
                    <TextField
                      label="Date of Birth"
                      name="dob"
                      type="date"
                      value={form.dob}
                      onChange={change}
                      slotProps={{ inputLabel: { shrink: true } }}
                      fullWidth
                      size="small"
                    />
                  </Box>
                </>
              )}
              <TextField
                label="Email"
                name="email"
                type="email"
                required
                value={form.email}
                onChange={change}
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
                required
                value={form.password}
                onChange={change}
                error={Boolean(fieldErrors.password)}
                helperText={
                  fieldErrors.password ||
                  (isSignup ? "At least 6 characters" : "")
                }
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
              {!isSignup && (
                <Box sx={{ textAlign: "right", mt: -1 }}>
                  <Button
                    onClick={() => switchScreen("forgot")}
                    size="small"
                    sx={{ textTransform: "none", fontWeight: 600 }}
                  >
                    Forgot password?
                  </Button>
                </Box>
              )}
              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={isSubmitting}
                sx={{ mt: 1, textTransform: "none", fontWeight: 600, py: 1 }}
              >
                {isSubmitting
                  ? "Please wait…"
                  : isSignup
                    ? "Sign up"
                    : "Log in"}
              </Button>
            </Stack>
          </Box>
        )}
        {screen !== "forgot" && (
          <>
            <Divider sx={{ my: 2 }}>
              <Typography variant="caption" color="text.secondary">
                OR
              </Typography>
            </Divider>
            <Typography variant="body2" align="center" color="text.secondary">
              {isSignup
                ? "Already have an account? "
                : "Don't have an account? "}
              <Button
                onClick={() => switchScreen(isSignup ? "login" : "signup")}
                size="small"
                sx={{
                  textTransform: "none",
                  fontWeight: 600,
                  p: 0,
                  minWidth: 0,
                }}
              >
                {isSignup ? "Log in" : "Sign up"}
              </Button>
            </Typography>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
export { AuthDialog };
