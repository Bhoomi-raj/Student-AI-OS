
import { useState } from "react";

import {
  MessagesSquare,
  Trash2,
  ChevronDown,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import SectionHeader from "../ui/SectionHeader";
import EmptyState from "../ui/EmptyState";
import Button from "../ui/Button";

import {
  getInterviewCategoryLabel,
} from "../../utils/interviewUtils";

function InterviewHistory({
  interviews = [],
  onDelete,
  saving = false,
}) {
  const [expandedId, setExpandedId] = useState(null);

  const sorted = [...interviews]
    .filter((item) => item.status === "completed")
    .sort(
      (a, b) =>
        (b.completedAt || "").localeCompare(
          a.completedAt || ""
        )
    );

  return (
    <Card>

      <SectionHeader
        title="Interview History"
        subtitle="Review previous practice sessions"
        icon={MessagesSquare}
      />

      {!sorted.length ? (
        <EmptyState
          icon={MessagesSquare}
          title="No mock interviews yet"
          description="Complete a mock interview to view your results."
        />
      ) : (
        <div className="space-y-4 mt-5">

          {sorted.map((interview) => (
            <div
              key={interview.id}
              className="border border-border rounded-xl p-4 space-y-3"
            >

              <div className="flex flex-wrap items-start gap-3">

                <div className="flex-1">

                  <h3 className="font-semibold">
                    {interview.title}
                  </h3>

                  <p className="text-xs text-text-secondary mt-1">
                    {interview.completedAt
                      ? new Date(
                          interview.completedAt
                        ).toLocaleDateString("en-IN")
                      : ""}
                  </p>

                </div>

                <Badge
                  variant={
                    interview.score >= 80
                      ? "success"
                      : interview.score >= 60
                      ? "warning"
                      : "danger"
                  }
                >
                  {interview.score}%
                </Badge>

                <button
                  type="button"
                  aria-label="Delete interview"
                  disabled={saving}
                  onClick={() => onDelete(interview)}
                  className="text-text-muted hover:text-danger"
                >
                  <Trash2 size={17} />
                </button>

              </div>

              <div className="flex flex-wrap gap-3 text-xs text-text-secondary">

                <span>
                  {interview.questionCount} questions
                </span>

                <span>
                  {Math.floor(
                    (interview.durationSeconds || 0) / 60
                  )} min {
                    (interview.durationSeconds || 0) % 60
                  } sec
                </span>

                <span>
                  {interview.category === "all"
                    ? "Mixed Interview"
                    : getInterviewCategoryLabel(
                        interview.category
                      )}
                </span>

              </div>

              <Button
                size="sm"
                variant="outline"
                icon={ChevronDown}
                onClick={() =>
                  setExpandedId(
                    expandedId === interview.id
                      ? null
                      : interview.id
                  )
                }
              >
                {expandedId === interview.id
                  ? "Hide Results"
                  : "View Results"}
              </Button>

              {expandedId === interview.id && (
                <div className="space-y-3 border-t border-border pt-3">

                  {(interview.answers || []).map(
                    (answer, index) => (
                      <div
                        key={answer.questionId}
                        className="bg-background rounded-lg p-3"
                      >

                        <div className="flex justify-between gap-3">

                          <p className="text-sm font-medium">
                            {index + 1}. {answer.question}
                          </p>

                          <span className="text-sm font-semibold text-primary shrink-0">
                            {answer.rating}/5
                          </span>

                        </div>

                        <p className="text-xs text-text-secondary mt-2 whitespace-pre-wrap break-words">
                          {answer.answer || "No answer provided"}
                        </p>

                      </div>
                    )
                  )}

                </div>
              )}

            </div>
          ))}

        </div>
      )}

    </Card>
  );
}

export default InterviewHistory;
