import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { LoaderCircle } from "lucide-react";

import useAuth from "../hooks/useAuth";

export default function ProtectedRoute() {
  const {
    isAuthenticated,
    initializing,
  } = useAuth();

  const location = useLocation();

  if (initializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">

        <div className="flex flex-col items-center gap-3">

          <LoaderCircle
            size={32}
            className="animate-spin text-primary"
          />

          <p className="text-sm text-text-secondary">
            Loading your workspace...
          </p>

        </div>

      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
}