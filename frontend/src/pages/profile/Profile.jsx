import { useState } from "react";

import {
  User,
  GraduationCap,
  Save,
  Mail,
  CheckCircle,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";

import Card from "../../components/ui/Card";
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

export default function Profile() {
  const {
    user,
    updateProfile,
    loading,
    error,
    clearError,
  } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || "",
    college: user?.college || "",
    department: user?.department || "",
    degree: user?.degree || "",
    semester: String(user?.semester || 1),
    graduationYear: user?.graduationYear || "",
  });

  const [saved, setSaved] = useState(false);

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSaved(false);
    clearError();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setSaved(false);

    const success = await updateProfile(form);

    setSaved(success);
  }

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold">
          My Profile
        </h1>

        <p className="mt-1 text-sm text-text-secondary">
          Manage your personal and academic information.
        </p>
      </div>

      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-blue-600 p-6 text-white">

        <div className="flex flex-wrap items-center gap-5">

          <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-white/30 bg-white/15 text-3xl font-bold">
            {user?.name?.charAt(0)?.toUpperCase() || "S"}
          </div>

          <div>
            <h2 className="text-2xl font-bold">
              {user?.name}
            </h2>

            <p className="mt-1 text-blue-100">
              {user?.degree} · {user?.department}
            </p>

            <p className="mt-2 flex items-center gap-2 text-sm text-blue-100">
              <Mail size={16} />
              {user?.email}
            </p>
          </div>

        </div>

      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        <Card className="space-y-5">

          <h2 className="flex items-center gap-2 font-semibold">
            <User size={20} className="text-primary" />
            Personal Information
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">

            <Input
              label="Full Name"
              required
              minLength={2}
              maxLength={255}
              value={form.name}
              disabled={loading}
              onChange={(event) =>
                updateField("name", event.target.value)
              }
            />

            <Input
              label="Email Address"
              value={user?.email || ""}
              disabled
            />

          </div>

        </Card>

        <Card className="space-y-5">

          <h2 className="flex items-center gap-2 font-semibold">
            <GraduationCap
              size={20}
              className="text-primary"
            />
            Academic Information
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">

            {[
              ["college", "College / University", 255],
              ["department", "Branch", 100],
              ["degree", "Degree", 100],
            ].map(([field, label, maxLength]) => (
              <Input
                key={field}
                label={label}
                required
                maxLength={maxLength}
                value={form[field]}
                disabled={loading}
                onChange={(event) =>
                  updateField(field, event.target.value)
                }
              />
            ))}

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

        </Card>

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        {saved && (
          <div className="flex items-center gap-2 rounded-lg bg-success-light p-3 text-sm text-success">

            <CheckCircle size={18} />

            Profile updated successfully.

          </div>
        )}

        <div className="flex justify-end">

          <Button
            type="submit"
            icon={Save}
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Changes"}
          </Button>

        </div>

      </form>

    </div>
  );
}