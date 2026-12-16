import { useState } from "react";
import { Alert, Box, Button, TextField, Typography } from "@mui/material";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import { useAuth } from "../context/AuthContext";

const emptyForm = { name: "", email: "", message: "" };

function Contact() {
  const [form, setForm] = useState(emptyForm);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const { isAuthenticated } = useAuth();

  const change = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setSent(false);
    setError("");
  };

  const submit = (event) => {
    event.preventDefault();
    if (!isAuthenticated) {
      setError("Please log in before submitting your message.");
      return;
    }

    setError("");
    setSent(true);
    const subject = encodeURIComponent(`Message from ${form.name}`);
    const body = encodeURIComponent(
      `${form.message}\n\nFrom: ${form.name}\nEmail: ${form.email}`,
    );
    window.location.href = `mailto:hello@myblog.com?subject=${subject}&body=${body}`;
    setForm(emptyForm);
  };

  return (
    <Box sx={{ maxWidth: 1152, mx: "auto", px: { xs: 2, sm: 3 }, py: { xs: 7, sm: 10 } }}>
      <Box sx={{ mb: 5, maxWidth: 576 }}>
        <Typography variant="overline" sx={{ fontWeight: 600, letterSpacing: "0.1em", color: "#2563EB" }}>
          Contact
        </Typography>
        <Typography variant="h2" sx={{ mt: 1.5, fontSize: { xs: "2rem", sm: "2.25rem" }, fontWeight: 800, color: "#111827" }}>
          Let&apos;s talk.
        </Typography>
        <Typography sx={{ mt: 1.5, color: "#4B5563" }}>
          Have a question or an idea? Send us a message and we&apos;ll get back
          to you.
        </Typography>
      </Box>

      <Box sx={{ display: "grid", gap: 4, gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1fr) 280px" } }}>
        <form
          onSubmit={submit}
          style={{ border: "1px solid #e5e7eb", borderRadius: 12, background: "white", padding: "clamp(20px, 4vw, 28px)" }}
        >
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}
          {sent && (
            <Alert severity="success" sx={{ mb: 3 }}>
              Your message has been sent. Thank you!
            </Alert>
          )}
          <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
            <TextField
              label="Name"
              name="name"
              value={form.name}
              onChange={change}
              required
              fullWidth
            />
            <TextField
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={change}
              required
              fullWidth
            />
          </Box>
          <TextField
            label="Message"
            name="message"
            value={form.message}
            onChange={change}
            required
            fullWidth
            multiline
            minRows={6}
            sx={{ mt: 4 }}
          />
          <Button type="submit" variant="contained" sx={{ mt: 3, px: 3 }}>
            Send message
          </Button>
        </form>

        <Box component="aside" sx={{ border: "1px solid #e5e7eb", borderRadius: 3, bgcolor: "white", p: 3, height: "fit-content" }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: "#111827" }}>Contact details</Typography>
          <Box sx={{ mt: 2.5, display: "grid", gap: 2.5, fontSize: "0.875rem", color: "#4B5563" }}>
            <Box sx={{ display: "flex", gap: 1.5 }}><EmailOutlinedIcon fontSize="small" sx={{ color: "#2563EB" }} />
              <Box>
                <Typography sx={{ fontWeight: 600, color: "#111827" }}>Email</Typography><a
                  href="mailto:hello@myblog.com"
                  style={{ marginTop: 4, display: "inline-block" }}
                >
                  hello@myblog.com
                </a>
              </Box>
            </Box>
            <Box sx={{ display: "flex", gap: 1.5 }}>
              <AccessTimeOutlinedIcon
                fontSize="small"
                sx={{ color: "#2563EB" }}
              />
              <Box>
                <Typography sx={{ fontWeight: 600, color: "#111827" }}>Response time</Typography><Typography sx={{ mt: 0.5 }}>Usually within 1–2 days</Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export { Contact };
