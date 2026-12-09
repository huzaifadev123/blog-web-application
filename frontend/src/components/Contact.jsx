import { useState } from "react";
import { Alert, Button, TextField } from "@mui/material";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";

const emptyForm = { name: "", email: "", message: "" };

function Contact() {
  const [form, setForm] = useState(emptyForm);
  const [sent, setSent] = useState(false);

  const change = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setSent(false);
  };

  const submit = (event) => {
    event.preventDefault();
    setSent(true);
    const subject = encodeURIComponent(`Message from ${form.name}`);
    const body = encodeURIComponent(
      `${form.message}\n\nFrom: ${form.name}\nEmail: ${form.email}`,
    );
    window.location.href = `mailto:hello@myblog.com?subject=${subject}&body=${body}`;
    setForm(emptyForm);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="mb-10 max-w-xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-[#2563EB]">
          Contact
        </p>
        <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold text-[#111827]">
          Let&apos;s talk.
        </h1>
        <p className="mt-3 text-[#4B5563]">
          Have a question or an idea? Send us a message and we&apos;ll get back
          to you.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
        <form
          onSubmit={submit}
          className="rounded-xl border border-gray-200 bg-white p-5 sm:p-7"
        >
          {sent && (
            <Alert severity="success" sx={{ mb: 3 }}>
              Your message has been sent. Thank you!
            </Alert>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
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
          </div>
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

        <aside className="rounded-xl border border-gray-200 bg-white p-6 h-fit">
          <h2 className="text-lg font-bold text-[#111827]">Contact details</h2>
          <div className="mt-5 space-y-5 text-sm text-[#4B5563]">
            <div className="flex gap-3">
              <EmailOutlinedIcon fontSize="small" className="text-[#2563EB]" />
              <div>
                <p className="font-semibold text-[#111827]">Email</p>
                <a
                  href="mailto:hello@myblog.com"
                  className="mt-1 inline-block hover:text-[#2563EB]"
                >
                  hello@myblog.com
                </a>
              </div>
            </div>
            <div className="flex gap-3">
              <AccessTimeOutlinedIcon
                fontSize="small"
                className="text-[#2563EB]"
              />
              <div>
                <p className="font-semibold text-[#111827]">Response time</p>
                <p className="mt-1">Usually within 1–2 days</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export { Contact };