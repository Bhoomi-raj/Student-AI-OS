
import {
  CircleCheck,
  CircleAlert,
  ListChecks,
} from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import ProgressBar from "../ui/ProgressBar";
import EmptyState from "../ui/EmptyState";

import {
  getResumeAnalysis,
} from "../../utils/resumeUtils";

function ResumeAnalysis({ resume }) {
  const analysis = getResumeAnalysis(resume);

  return (
    <Card>

      <SectionHeader
        title="Resume Analysis"
        subtitle="Completeness and basic ATS-oriented checks"
        icon={ListChecks}
      />

      {!resume ? (
        <EmptyState
          icon={ListChecks}
          title="No resume selected"
          description="Create a resume to analyze its completeness."
        />
      ) : resume.source === "upload" ? (
        <EmptyState
          icon={ListChecks}
          title="PDF analysis unavailable"
          description="Uploaded PDF content will be analyzed after backend integration."
        />
      ) : (
        <div className="space-y-5 mt-5">

          <div className="bg-primary-light rounded-xl p-4">

            <p className="text-sm text-primary">
              {resume.title}
            </p>

            <p className="text-3xl font-bold text-primary mt-2">
              {analysis.score}%
            </p>

            <p className="text-xs text-text-secondary mt-1">
              {analysis.passed} of {analysis.total} checks passed
            </p>

            <div className="mt-3">
              <ProgressBar value={analysis.score} />
            </div>

          </div>

          <div className="space-y-3">

            {analysis.checks.map((check) => (
              <div
                key={check.label}
                className="flex items-center gap-3 border-b border-border pb-3"
              >

                {check.passed ? (
                  <CircleCheck
                    size={19}
                    className="text-success shrink-0"
                  />
                ) : (
                  <CircleAlert
                    size={19}
                    className="text-warning shrink-0"
                  />
                )}

                <span className="flex-1 text-sm">
                  {check.label}
                </span>

                <span className="text-xs text-text-muted">
                  {check.passed ? check.weight : 0}/{check.weight}
                </span>

              </div>
            ))}

          </div>

          <p className="text-xs text-text-muted">
            This analysis measures basic resume completeness.
            It does not predict ATS ranking or hiring outcomes.
          </p>

        </div>
      )}

    </Card>
  );
}

export default ResumeAnalysis;
