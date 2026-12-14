import { useEffect, useState } from "react";
import { Navigate } from "react-router";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { apiClient } from "../api/apiClient.js";
import { useAuth } from "../context/AuthContext.jsx";
import { readProfileImage } from "../utils/profileImage.js";

const dateFieldValue = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState(user);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreviewOpen, setImagePreviewOpen] = useState(false);
  const userId = user?._id;

  useEffect(() => {
    if (!userId) return;
    let active = true;
    apiClient
      .get("/auth/me")
      .then((result) => {
        if (!active) return;
        updateUser(result.data.user);
        setForm(result.data.user);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });
    return () => {
      active = false;
    };
  }, [updateUser, userId]);

  if (!user) return <Navigate to="/login" replace />;
  if (!form) return null;

  const hasChanges =
    form.fullName !== (user.fullName || "") ||
    (form.phone || "") !== (user.phone || "") ||
    dateFieldValue(form.dob) !== dateFieldValue(user.dob) ||
    (form.profileImage || "") !== (user.profileImage || "");

  const change = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
    setNotice("");
  };

  const selectProfileImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const profileImage = await readProfileImage(file);
      setForm((current) => ({ ...current, profileImage }));
      setError("");
      setNotice("");
    } catch (imageError) {
      setError(imageError.message);
    }
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");
    setNotice("");
    try {
      const result = await apiClient.put("/auth/me", {
        fullName: form.fullName,
        phone: form.phone || "",
        dob: form.dob || null,
        ...(form.profileImage !== user.profileImage
          ? { profileImage: form.profileImage }
          : {}),
      });
      updateUser(result.data.user);
      setForm(result.data.user);
      setNotice("Your profile has been updated.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        maxWidth: 720,
        mx: "auto",
        px: { xs: 2, sm: 3 },
        py: { xs: 5, md: 8 },
      }}
    >
      <Typography variant="h3" sx={{ fontWeight: 800, color: "#111827" }}>
        Your profile
      </Typography>
      <Typography sx={{ mt: 1, mb: 4, color: "#66716d" }}>
        View and update your account information.
      </Typography>
      <Box
        component="form"
        onSubmit={saveProfile}
        sx={{
          p: { xs: 2.5, sm: 4 },
          border: "1px solid #e5e9e6",
          borderRadius: 3,
          bgcolor: "background.paper",
        }}
      >
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {notice && <Alert severity="success" sx={{ mb: 2 }}>{notice}</Alert>}
        <Stack spacing={2.5}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <IconButton
              aria-label="View profile picture"
              disabled={!form.profileImage}
              onClick={() => setImagePreviewOpen(true)}
              sx={{ p: 0 }}
            >
              <Avatar
                src={form.profileImage}
                alt={`${form.fullName}'s profile picture`}
                sx={{
                  width: 88,
                  height: 88,
                  cursor: form.profileImage ? "zoom-in" : "default",
                }}
              />
            </IconButton>
            <Box>
              <Button component="label" variant="outlined">
                Change picture
                <input
                  hidden
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={selectProfileImage}
                />
              </Button>
              <Typography variant="caption" display="block" color="text.secondary" mt={0.75}>
                JPEG, PNG, or WebP; up to 1 MiB.
              </Typography>
            </Box>
          </Box>
          <TextField
            label="Full name"
            name="fullName"
            required
            value={form.fullName || ""}
            onChange={change}
            inputProps={{ minLength: 2, maxLength: 80 }}
            fullWidth
          />
          <TextField
            label="Email"
            type="email"
            value={form.email || ""}
            disabled
            fullWidth
          />
          <TextField
            label="Phone"
            name="phone"
            value={form.phone || ""}
            onChange={change}
            fullWidth
          />
          <TextField
            label="Date of birth"
            name="dob"
            type="date"
            value={dateFieldValue(form.dob)}
            onChange={change}
            slotProps={{ inputLabel: { shrink: true } }}
            fullWidth
          />
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting || !hasChanges}
          >
            {isSubmitting ? "Saving…" : "Save changes"}
          </Button>
        </Stack>
      </Box>
      <Dialog
        open={imagePreviewOpen}
        onClose={() => setImagePreviewOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {form.fullName}&apos;s profile picture
          <IconButton
            aria-label="Close profile picture"
            onClick={() => setImagePreviewOpen(false)}
            size="small"
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ display: "grid", placeItems: "center", pb: 3 }}>
          <Box
            component="img"
            src={form.profileImage}
            alt={`${form.fullName}'s enlarged profile picture`}
            sx={{
              display: "block",
              maxWidth: "100%",
              maxHeight: "70vh",
              objectFit: "contain",
              borderRadius: 2,
            }}
          />
        </DialogContent>
      </Dialog>
    </Box>
  );
}

export { Profile };
