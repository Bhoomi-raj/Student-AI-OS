import {
  User,
  Shield,
  LogOut,
  Info,
  Brain,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";

import useAuth from "../../hooks/useAuth";
import useAI from "../../hooks/useAI";

import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";

export default function Settings() {
  const {
    user,
    logout,
    loading,
    error,
  } = useAuth();

  const {
    contextSettings,
    toggleStudentContext,
    toggleContextCategory,
    generating,
  } = useAI();

  const categories = [
    ["academic", "Academic Data"],
    ["productivity", "Productivity Data"],
    ["career", "Career Data"],
  ];

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold">
          Settings
        </h1>

        <p className="text-sm leading-relaxed text-text-secondary">
  Your account and profile are stored in the backend
  database. Authentication uses signed access tokens
  and hashed passwords. Other workspace modules
  currently use demonstration data.
</p>
      </div>

      {/* ACCOUNT */}

      <Card className="space-y-4">

        <h2 className="flex items-center gap-2 font-semibold">
          <User size={20} className="text-primary" />
          Account Settings
        </h2>

        <div className="rounded-lg bg-background p-4">
          <p className="font-semibold">{user?.name}</p>

          <p className="mt-1 text-sm text-text-secondary">
            {user?.email}
          </p>
        </div>

        <Link
          to="/profile"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary"
        >
          Edit Profile
          <ArrowRight size={16} />
        </Link>

      </Card>

      {/* AI PRIVACY */}

      <Card className="space-y-4">

        <h2 className="flex items-center gap-2 font-semibold">
          <Brain size={20} className="text-primary" />
          AI Preferences
        </h2>

        <label className="flex items-center justify-between gap-4 rounded-lg border border-border p-4">

          <div>
            <p className="text-sm font-medium">
              Student Context Intelligence
            </p>

            <p className="mt-1 text-xs text-text-secondary">
              Allow the assistant to use student records.
            </p>
          </div>

          <input
            type="checkbox"
            className="h-5 w-5 accent-blue-600"
            checked={Boolean(contextSettings?.enabled)}
            disabled={generating || !contextSettings}
            onChange={toggleStudentContext}
          />

        </label>

        {categories.map(([key, label]) => (
          <label
            key={key}
            className="flex items-center justify-between rounded-lg bg-background p-3"
          >
            <span className="text-sm">{label}</span>

            <input
              type="checkbox"
              className="h-5 w-5 accent-blue-600"
              checked={Boolean(contextSettings?.[key])}
              disabled={
                generating ||
                !contextSettings?.enabled
              }
              onChange={() =>
                toggleContextCategory(key)
              }
            />
          </label>
        ))}

      </Card>

      {/* PRIVACY */}

      <Card className="space-y-3">

        <h2 className="flex items-center gap-2 font-semibold">
          <Shield size={20} className="text-primary" />
          Privacy & Security
        </h2>

        <p className="text-sm leading-relaxed text-text-secondary">
          This demo uses local browser storage and
          mock student records. Secure authentication
          and database-backed accounts will be enabled
          during backend integration.
        </p>

      </Card>

      {/* APPLICATION INFORMATION */}

      <Card className="space-y-3">

        <h2 className="flex items-center gap-2 font-semibold">
          <Info size={20} className="text-primary" />
          About Application
        </h2>

        <div className="flex justify-between text-sm">
          <span>Application</span>
          <span className="font-medium">
  Development — API Connected
</span>
        </div>

        <div className="flex justify-between text-sm">
          <span>Version</span>
          <span>1.0.0 MVP</span>
        </div>

        <div className="flex justify-between text-sm">
          <span>Environment</span>
          <span>Demo Mode</span>
        </div>

      </Card>

      {/* LOGOUT */}

      <Card className="space-y-3">

        <h2 className="font-semibold">Session</h2>

        <p className="text-sm text-text-secondary">
          Sign out of your student workspace.
        </p>

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        <Button
          variant="danger"
          icon={LogOut}
          disabled={loading}
          onClick={logout}
        >
          {loading ? "Signing out..." : "Sign Out"}
        </Button>

      </Card>

    </div>
  );
}