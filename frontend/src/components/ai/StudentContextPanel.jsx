
import {
  Brain,
  RefreshCw,
  GraduationCap,
  Target,
  BriefcaseBusiness,
} from "lucide-react";

import useAI from "../../hooks/useAI";

import ContextSelector from "./ContextSelector";

function ContextMetric({ label, value }) {
  return (
    <div className="rounded-lg bg-background p-3">
      <p className="text-xs text-text-secondary">
        {label}
      </p>

      <p className="mt-1 text-lg font-bold text-text-primary">
        {value ?? "—"}
      </p>
    </div>
  );
}

export default function StudentContextPanel() {
  const {
    studentContext,
    contextSettings,
    contextLoading,
    contextError,
    refreshStudentContext,
    toggleStudentContext,
    toggleContextCategory,
    generating,
  } = useAI();

  const academic = contextSettings.academic
    ? studentContext?.academic
    : null;

  const productivity = contextSettings.productivity
    ? studentContext?.productivity
    : null;

  const career = contextSettings.career
    ? studentContext?.career
    : null;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain
            size={22}
            className="text-primary"
          />

          <h3 className="font-semibold">
            Context Intelligence
          </h3>
        </div>

        <button
          type="button"
          title="Refresh student context"
          aria-label="Refresh student context"
          disabled={
            contextLoading ||
            generating ||
            !contextSettings.enabled
          }
          onClick={refreshStudentContext}
          className="rounded-lg p-2 text-text-secondary hover:bg-background disabled:opacity-40"
        >
          <RefreshCw
            size={17}
            className={
              contextLoading ? "animate-spin" : ""
            }
          />
        </button>
      </div>

      <ContextSelector
        settings={contextSettings}
        onToggleContext={toggleStudentContext}
        onToggleCategory={toggleContextCategory}
        disabled={generating}
      />

      {contextError && (
        <p role="alert" className="text-sm text-danger">
          {contextError}
        </p>
      )}

      {contextLoading && (
        <p className="text-sm text-text-secondary">
          Loading student context...
        </p>
      )}

      {contextSettings.enabled && !contextLoading && (
        <div className="space-y-5">
          {academic && (
            <section>
              <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <GraduationCap
                  size={17}
                  className="text-primary"
                />
                Academic Overview
              </h4>

              <div className="grid grid-cols-2 gap-2">
                <ContextMetric
                  label="Attendance"
                  value={
                    academic.attendance !== null
                      ? `${academic.attendance}%`
                      : "—"
                  }
                />

                <ContextMetric
                  label="CGPA"
                  value={academic.cgpa}
                />

                <ContextMetric
                  label="Subjects"
                  value={academic.totalSubjects}
                />

                <ContextMetric
                  label="Upcoming Exams"
                  value={academic.upcomingExams.length}
                />
              </div>
            </section>
          )}

          {productivity && (
            <section>
              <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <Target
                  size={17}
                  className="text-success"
                />
                Productivity Overview
              </h4>

              <div className="grid grid-cols-2 gap-2">
                <ContextMetric
                  label="Pending Tasks"
                  value={productivity.pendingTasks}
                />

                <ContextMetric
                  label="Completed Tasks"
                  value={productivity.completedTasks}
                />

                <ContextMetric
                  label="Study Today"
                  value={`${(
                    productivity.todayStudyMinutes / 60
                  ).toFixed(1)}h`}
                />

                <ContextMetric
                  label="Active Goals"
                  value={productivity.activeGoals.length}
                />
              </div>
            </section>
          )}

          {career && (
            <section>
              <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <BriefcaseBusiness
                  size={17}
                  className="text-primary"
                />
                Career Overview
              </h4>

              <div className="grid grid-cols-2 gap-2">
                <ContextMetric
                  label="Skills"
                  value={career.totalSkills}
                />

                <ContextMetric
                  label="DSA Solved"
                  value={career.dsaSolved}
                />

                <ContextMetric
                  label="Projects"
                  value={career.totalProjects}
                />

                <ContextMetric
                  label="Applications"
                  value={career.totalApplications}
                />
              </div>
            </section>
          )}

          {Object.entries(
            studentContext?.errors || {}
          ).map(([category, message]) => (
            <p
              key={category}
              className="text-xs text-warning"
            >
              {category}: {message}
            </p>
          ))}

          {studentContext?.updatedAt && (
            <p className="text-xs text-text-muted">
              Last updated:{" "}
              {new Date(
                studentContext.updatedAt
              ).toLocaleTimeString()}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
