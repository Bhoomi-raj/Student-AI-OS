
import { Link } from "react-router-dom";

import {
  MessageSquare,
  FileText,
} from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import ProgressBar from "../ui/ProgressBar";

function InterviewAnalytics({
  interviews,
  resume,
}) {
  const metrics = [
    {
      label: "Total Interviews",
      value: interviews.total,
    },
    {
      label: "Completed",
      value: interviews.completed,
    },
    {
      label: "Scheduled",
      value: interviews.scheduled,
    },
    {
      label: "Best Score",
      value: interviews.bestScore === null
        ? "—"
        : `${interviews.bestScore}%`,
    },
  ];

  return (
    <Card>

      <SectionHeader
        title="Interview & Resume Preparation"
        subtitle="Evaluate your placement preparation"
        icon={MessageSquare}
      />

      <div className="grid grid-cols-2 gap-3 mt-5">

        {metrics.map((item) => (
          <div
            key={item.label}
            className="bg-background rounded-xl p-4"
          >

            <p className="text-xs text-text-secondary">
              {item.label}
            </p>

            <p className="text-xl font-bold mt-1">
              {item.value}
            </p>

          </div>
        ))}

      </div>

      <div className="mt-5 space-y-2">

        <div className="flex justify-between text-sm">

          <span>Average Interview Score</span>

          <span className="font-semibold">
            {interviews.averageScore === null
              ? "Not assessed"
              : `${interviews.averageScore}%`}
          </span>

        </div>

        <ProgressBar
          value={interviews.averageScore ?? 0}
        />

        <p className="text-xs text-text-secondary">
          {interviews.scoredCount} scored interviews
        </p>

      </div>

      <Link
        to="/career/interviews"
        className="inline-block text-sm text-primary mt-4 hover:underline"
      >
        Continue Interview Preparation
      </Link>

      <div className="border-t border-border mt-6 pt-5">

        <div className="flex items-center gap-3">

          <div className="p-3 rounded-xl bg-primary-light text-primary">
            <FileText size={22} />
          </div>

          <div>

            <h4 className="font-semibold">
              Resume Preparation
            </h4>

            <p className="text-xs text-text-secondary">
              {resume.total} saved resumes
            </p>

          </div>

        </div>

        <div className="space-y-2 mt-4">

          <div className="flex justify-between text-sm">

            <span>Best Recorded Readiness</span>

            <span className="font-semibold">
              {resume.bestScore === null
                ? "Not assessed"
                : `${resume.bestScore}%`}
            </span>

          </div>

          <ProgressBar
            value={resume.bestScore ?? 0}
            variant="success"
          />

        </div>

        <Link
          to="/career/resume"
          className="inline-block text-sm text-primary mt-4 hover:underline"
        >
          Manage Resumes
        </Link>

      </div>

    </Card>
  );
}

export default InterviewAnalytics;
