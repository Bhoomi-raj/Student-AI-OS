
import {
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  AcademicProvider,
} from "../context/AcademicContext";

import AcademicHeader from "../components/academic/AcademicHeader";
import AcademicTabs from "../components/academic/AcademicTabs";

import Skeleton from "../components/ui/Skeleton";
import ErrorState from "../components/ui/ErrorState";
import EmptyState from "../components/ui/EmptyState";

import useAcademic from "../hooks/useAcademic";

function AcademicContent() {
    const location = useLocation();

const isSemesterPage =
  location.pathname.replace(/\/$/, "") ===
  "/academics/semesters";
  const {
    data,
    loading,
    error,
    retry,
  } = useAcademic();

  return (
    <div className="space-y-6 min-w-0">

      <AcademicHeader />

      <AcademicTabs />

      {loading ? (
        <div
          role="status"
          aria-label="Loading academic data"
          className="space-y-4"
        >

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">

            {Array.from({ length: 4 }).map(
              (_, index) => (
                <Skeleton
                  key={index}
                  className="h-32"
                />
              )
            )}

          </div>

          <Skeleton className="h-80 w-full" />

        </div>
      ) : error ? (
        <ErrorState
          title="Unable to load academic data"
          message={error}
          onRetry={retry}
        />
      ) : !data && !isSemesterPage ? (
        <EmptyState
          title="No academic data available"
          description="Select an available semester."
        />
      ) : (
        <Outlet />
      )}

    </div>
  );
}

function AcademicLayout() {
  return (
    <AcademicProvider>
      <AcademicContent />
    </AcademicProvider>
  );
}

export default AcademicLayout;
