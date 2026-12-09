import { useState } from "react";
import { useNavigate } from "react-router";
import { AuthDialog } from "./AuthDialog.jsx";

function SignUp() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(true);
  const close = () => {
    setOpen(false);
    navigate("/");
  };
  return (
    <>
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl font-extrabold text-[#111827]">
          Create your account
        </h1>
        <p className="mt-2 text-[#4B5563]">
          Join My Blog and start reading today.
        </p>
      </div>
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
