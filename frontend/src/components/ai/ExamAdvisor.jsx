import Badge from "../ui/Badge";
import ProgressBar from "../ui/ProgressBar";

export default function ExamAdvisor({
  exams = [],
}) {
  return (
    <section className="space-y-3">
      <h3 className="font-semibold">
        Exam Preparation Priorities
      </h3>

      {exams.length === 0 && (
        <p className="text-sm text-text-muted">
          No upcoming exams recorded.
        </p>
      )}

      {exams.map((exam, index) => (
        <div
          key={`${exam.subject}-${exam.date}-${index}`}
          className="space-y-3 rounded-xl border border-border p-4"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">
                #{index + 1} {exam.subject}
              </p>

              <p className="text-xs text-text-secondary">
                {exam.daysRemaining === 0
                  ? "Exam today"
                  : `${exam.daysRemaining} days remaining`}
              </p>
            </div>

            <Badge
              variant={
                exam.risk === "high"
                  ? "danger"
                  : exam.risk === "medium"
                    ? "warning"
                    : "success"
              }
            >
              {exam.risk} priority
            </Badge>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span>Preparation</span>

              <span>
                {exam.preparation === null
                  ? "Unknown"
                  : `${exam.preparation}%`}
              </span>
            </div>

            {exam.preparation !== null && (
              <ProgressBar value={exam.preparation} />
            )}
          </div>

          <p className="text-xs text-text-secondary">
            Priority score: {exam.priorityScore}/100
          </p>
        </div>
      ))}
    </section>
  );
}