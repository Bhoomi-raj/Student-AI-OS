
import {
  ClipboardList,
  Sparkles,
  ArrowRight,
  CalendarCheck,
} from "lucide-react";

import { Link } from "react-router-dom";

import Card from "../ui/Card";
import ProgressBar from "../ui/ProgressBar";
import SectionHeader from "../ui/SectionHeader";

function UpcomingExams({ exams = [] }) {
  const sortedExams = [...exams].sort(
    (a, b) => a.daysRemaining - b.daysRemaining
  );

  function getCountdownStyle(days) {
    if (days <= 3) {
      return "bg-danger-light text-red-700";
    }

    if (days <= 7) {
      return "bg-warning-light text-amber-800";
    }

    return "bg-primary-light text-primary";
  }

  function getPreparationVariant(preparation) {
    if (preparation >= 80) {
      return "success";
    }

    if (preparation >= 60) {
      return "primary";
    }

    if (preparation >= 30) {
      return "warning";
    }

    return "danger";
  }

  return (
    <Card className="h-full flex flex-col">

      <SectionHeader
        title="Upcoming Exams"
        subtitle={`${exams.length} upcoming exams`}
        icon={ClipboardList}
        actionLabel="View all"
        actionPath="/academics"
      />

      {sortedExams.length === 0 ? (
        <div className="flex flex-col items-center
          justify-center py-12 gap-3">

          <CalendarCheck
            size={36}
            className="text-success"
          />

          <p className="text-sm text-text-secondary">
            No upcoming exams.
          </p>

        </div>
      ) : (
        <div className="space-y-3">

          {sortedExams.map((exam) => (
            <div
              key={exam.id}
              className="border border-border rounded-xl
              p-4 hover:shadow-sm transition-shadow"
            >

              <div className="flex items-start
                justify-between gap-3">

                {/* Exam Information */}

                <div className="min-w-0">

                  <h3 className="text-sm font-semibold text-text-primary">
                    {exam.subject}
                  </h3>

                  <p className="text-xs text-text-secondary mt-1.5">
                    {exam.type} · {exam.totalMarks} marks
                  </p>

                </div>

                {/* Exam Countdown */}

                <div
                  className={`min-w-16 px-3 py-2 rounded-lg
                    text-center shrink-0
                    ${getCountdownStyle(exam.daysRemaining)}`}
                >

                  <p className="text-xl font-bold">
                    {exam.daysRemaining}
                  </p>

                  <p className="text-[10px] font-medium">
                    {exam.daysRemaining === 1
                      ? "day left"
                      : "days left"}
                  </p>

                </div>

              </div>

              {/* Preparation Progress */}

              <div className="mt-4">

                <div className="flex items-center
                  justify-between mb-2">

                  <span className="text-xs text-text-secondary">
                    Preparation
                  </span>

                  <span className="text-xs font-semibold text-text-primary">
                    {exam.preparation}%
                  </span>

                </div>

                <ProgressBar
                  value={exam.preparation}
                  variant={getPreparationVariant(
                    exam.preparation
                  )}
                />

              </div>

            </div>
          ))}

        </div>
      )}

      {/* Study Plan Recommendation */}

      {sortedExams.length > 0 && (
        <div className="mt-auto pt-4">

          <div className="flex items-start gap-3
            bg-blue-50 border border-blue-100
            rounded-xl p-4">

            <div className="w-9 h-9 shrink-0
              rounded-lg bg-primary-light
              flex items-center justify-center">

              <Sparkles
                size={18}
                className="text-primary"
              />

            </div>

            <div className="flex-1">

              <h3 className="text-sm font-semibold text-primary">
                Prepare smarter
              </h3>

              <p className="text-xs text-text-secondary
                leading-relaxed mt-1">

                Create a personalized study plan
                for your upcoming exams.

              </p>

              <Link
                to="/productivity"
                className="inline-flex items-center gap-1
                  text-xs font-semibold text-primary
                  hover:text-primary-hover mt-3"
              >
                Create study plan
                <ArrowRight size={13} />
              </Link>

            </div>

          </div>

        </div>
      )}

    </Card>
  );
}

export default UpcomingExams;
