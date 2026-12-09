import { useState } from "react";
import { useNavigate } from "react-router";
import { AuthDialog } from "./AuthDialog.jsx";

function Login() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(true);
  const close = () => {
    setOpen(false);
    navigate("/");
  };
  return (
    <>
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl font-extrabold text-[#111827]">Welcome back</h1>
        <p className="mt-2 text-[#4B5563]">Log in to continue to My Blog.</p>
      </div>
      <AuthDialog
        open={open}
        mode="login"
        onClose={close}
        onSwitchMode={(mode) =>
          navigate(mode === "signup" ? "/signup" : "/login")
        }
      />
    </>
  );
}

export { Login };
