import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";

import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

export default function Login() {
  const {
    login,
    loading,
    error,
    clearError,
  } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] =
    useState(false);

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    clearError();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    await login(form);
  }

  return (
    <div className="space-y-7">

      <div>
        <h2 className="text-3xl font-bold">
          Welcome back
        </h2>

        <p className="mt-2 text-sm text-text-secondary">
          Sign in to your student workspace.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        <Input
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          disabled={loading}
          value={form.email}
          onChange={(event) =>
            updateField("email", event.target.value)
          }
        />

        <div className="relative">

          <Input
            label="Password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            disabled={loading}
            value={form.password}
            className="pr-12"
            onChange={(event) =>
              updateField(
                "password",
                event.target.value
              )
            }
          />

          <button
            type="button"
            aria-label={
              showPassword
                ? "Hide password"
                : "Show password"
            }
            onClick={() =>
              setShowPassword((previous) => !previous)
            }
            className="absolute right-3 top-9 text-text-secondary"
          >
            {showPassword
              ? <EyeOff size={19} />
              : <Eye size={19} />}
          </button>

        </div>

        {error && (
          <div
            role="alert"
            className="flex gap-2 rounded-lg bg-danger-light p-3 text-sm text-danger"
          >
            <AlertCircle
              size={18}
              className="shrink-0"
            />

            {error}
          </div>
        )}

        <Button
          type="submit"
          icon={LogIn}
          disabled={loading}
          className="w-full"
        >
          {loading ? "Signing in..." : "Sign In"}
        </Button>

      </form>

      <p className="text-center text-sm text-text-secondary">

        Don't have an account?{" "}

        <Link
          to="/register"
          onClick={clearError}
          className="font-semibold text-primary"
        >
          Create Account
        </Link>

      </p>

    </div>
  );
}