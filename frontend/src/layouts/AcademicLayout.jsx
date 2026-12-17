
import {
  Outlet,
  useLocation,
  Link,
} from "react-router-dom";

import { Plus } from "lucide-react";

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
    semesters,
    loading,
    error,
    retry,
  } = useAcademic();

  const hasSemesters = (semesters?.length ?? 0) > 0;

  return (
    <div className="space-y-6 min-w-0">

      <AcademicHeader />

      <AcademicTabs />

      {!isSemesterPage && (
        <div className="flex justify-end">
          <Link
            to="/academics/semesters"
            className="inline-flex items-center gap-2
              rounded-lg bg-primary px-4 py-2.5
              text-sm font-medium text-white
              hover:opacity-90 transition"
          >
            <Plus size={17} />

            {hasSemesters
              ? "Manage Semesters"
              : "Create Semester"}
          </Link>
        </div>
      )}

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

        <div className="space-y-4">
          <EmptyState
            title={
              hasSemesters
                ? "No academic data available"
                : "Create your first semester"
            }
            description={
              hasSemesters
                ? "Select an available semester."
                : "Add your academic semester to start managing subjects, attendance, exams and assignments."
            }
          />

          <div className="flex justify-center">
            <Link
              to="/academics/semesters"
              className="inline-flex items-center gap-2
                rounded-lg bg-primary px-5 py-3
                text-sm font-medium text-white
                hover:opacity-90 transition"
            >
              <Plus size={18} />

              {hasSemesters
                ? "Manage Semesters"
                : "Create First Semester"}
            </Link>
          </div>
        </div>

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
