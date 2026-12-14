import { useState } from "react";
import { Link } from "react-router-dom";

import {
  UserPlus,
  AlertCircle,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";

import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Button from "../../components/ui/Button";

const semesterOptions = Array.from(
  { length: 20 },
  (_, index) => ({
    label: `Semester ${index + 1}`,
    value: String(index + 1),
  })
);

export default function Register() {
  const {
    register,
    loading,
    error,
    clearError,
  } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    college: "",
    degree: "",
    department: "",
    semester: "1",
    graduationYear: "",
  });

  const [validationError, setValidationError] =
    useState("");

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setValidationError("");
    clearError();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (form.password.length < 8) {
      setValidationError(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (form.password !== form.confirmPassword) {
      setValidationError("Passwords do not match.");
      return;
    }

    if (
      !form.name.trim() ||
      !form.college.trim() ||
      !form.degree.trim() ||
      !form.department.trim()
    ) {
      setValidationError(
        "Please complete all required fields."
      );
      return;
    }

    await register(form);
  }

  return (
    <div className="space-y-6">

      <div>
        <h2 className="text-3xl font-bold">
          Create your account
        </h2>

        <p className="mt-2 text-sm text-text-secondary">
          Start building your student workspace.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >

        <h3 className="text-sm font-semibold">
          Personal Information
        </h3>

        <Input
          label="Full Name"
          required
          maxLength={255}
          value={form.name}
          disabled={loading}
          onChange={(event) =>
            updateField("name", event.target.value)
          }
        />

        <Input
          label="Email Address"
          type="email"
          required
          value={form.email}
          disabled={loading}
          onChange={(event) =>
            updateField("email", event.target.value)
          }
        />

        <div className="grid gap-4 sm:grid-cols-2">

          <Input
            label="Password"
            type="password"
            required
            minLength={8}
            maxLength={128}
            value={form.password}
            disabled={loading}
            onChange={(event) =>
              updateField("password", event.target.value)
            }
          />

          <Input
            label="Confirm Password"
            type="password"
            required
            value={form.confirmPassword}
            disabled={loading}
            onChange={(event) =>
              updateField(
                "confirmPassword",
                event.target.value
              )
            }
          />

        </div>

        <div className="border-t border-border pt-4">

          <h3 className="text-sm font-semibold">
            Academic Information
          </h3>

        </div>

        <Input
          label="College / University"
          required
          maxLength={255}
          value={form.college}
          disabled={loading}
          onChange={(event) =>
            updateField("college", event.target.value)
          }
        />

        <div className="grid gap-4 sm:grid-cols-2">

          <Input
            label="Degree"
            placeholder="B.Tech"
            required
            maxLength={100}
            value={form.degree}
            disabled={loading}
            onChange={(event) =>
              updateField("degree", event.target.value)
            }
          />

          <Input
            label="Branch"
            placeholder="Computer Science"
            required
            maxLength={100}
            value={form.department}
            disabled={loading}
            onChange={(event) =>
              updateField(
                "department",
                event.target.value
              )
            }
          />

          <Select
            label="Current Semester"
            options={semesterOptions}
            value={form.semester}
            disabled={loading}
            onChange={(event) =>
              updateField("semester", event.target.value)
            }
          />

          <Input
            label="Graduation Year"
            type="number"
            min={1900}
            max={2100}
            required
            placeholder="2029"
            value={form.graduationYear}
            disabled={loading}
            onChange={(event) =>
              updateField(
                "graduationYear",
                event.target.value
              )
            }
          />

        </div>

        {(validationError || error) && (
          <div
            role="alert"
            className="flex gap-2 rounded-lg bg-danger-light p-3 text-sm text-danger"
          >
            <AlertCircle
              size={18}
              className="shrink-0"
            />

            {validationError || error}
          </div>
        )}

        <Button
          type="submit"
          icon={UserPlus}
          className="w-full"
          disabled={loading}
        >
          {loading
            ? "Creating account..."
            : "Create Account"}
        </Button>

      </form>

      <p className="text-center text-sm text-text-secondary">

        Already have an account?{" "}

        <Link
          to="/login"
          onClick={clearError}
          className="font-semibold text-primary"
        >
          Sign In
        </Link>

      </p>

    </div>
  );
}