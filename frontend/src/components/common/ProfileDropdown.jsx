import {
  useState,
  useEffect,
  useRef,
} from "react";

import { Link } from "react-router-dom";

import {
  ChevronDown,
  User,
  Settings,
  LogOut,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";

export default function ProfileDropdown() {
  const {
    user,
    logout,
    loading,
  } = useAuth();

  const [open, setOpen] = useState(false);

  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, []);

  return (
    <div ref={dropdownRef} className="relative">

      <button
        type="button"
        aria-expanded={open}
        aria-label="Open account menu"
        onClick={() => setOpen((previous) => !previous)}
        className="flex items-center gap-3 rounded-lg p-2 hover:bg-background"
      >

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">
          {user?.name?.charAt(0)?.toUpperCase() || "S"}
        </div>

        <div className="hidden text-left sm:block">
          <p className="max-w-32 truncate text-sm font-semibold">
            {user?.name || "Student"}
          </p>

          <p className="text-xs text-text-secondary">
            Student
          </p>
        </div>

        <ChevronDown
          size={16}
          className="text-text-secondary"
        />

      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-border bg-surface p-2 shadow-lg">

          <div className="border-b border-border px-3 py-3">
            <p className="truncate text-sm font-semibold">
              {user?.name}
            </p>

            <p className="truncate text-xs text-text-secondary">
              {user?.email}
            </p>
          </div>

          <Link
            to="/profile"
            onClick={() => setOpen(false)}
            className="mt-1 flex items-center gap-3 rounded-lg p-3 text-sm hover:bg-background"
          >
            <User size={17} />
            My Profile
          </Link>

          <Link
            to="/settings"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 rounded-lg p-3 text-sm hover:bg-background"
          >
            <Settings size={17} />
            Settings
          </Link>

          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              const success = await logout();

              if (success) setOpen(false);
            }}
            className="flex w-full items-center gap-3 rounded-lg p-3 text-left text-sm text-danger hover:bg-danger-light"
          >
            <LogOut size={17} />

            {loading ? "Signing out..." : "Sign Out"}
          </button>

        </div>
      )}

    </div>
  );
}