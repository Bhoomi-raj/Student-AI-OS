import Badge from "../ui/Badge";
import ProgressBar from "../ui/ProgressBar";

export default function AttendanceAdvisor({
  subjects = [],
  target = 75,
}) {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="font-semibold">
          Attendance Recovery Planner
        </h3>

        <p className="text-xs text-text-secondary">
          Required attendance: {target}%
        </p>
      </div>

      {subjects.length === 0 && (
        <p className="text-sm text-text-muted">
          No attendance records available.
        </p>
      )}

      {subjects.map((subject, index) => {
        const recovery = subject.recovery;

        if (!recovery) return null;

        const variant =
          recovery.status === "high"
            ? "danger"
            : recovery.status === "medium"
              ? "warning"
              : recovery.status === "unrecorded"
                ? "neutral"
                : "success";

        return (
          <div
            key={`${subject.name}-${index}`}
            className="space-y-3 rounded-xl border border-border p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold">
                {subject.name}
              </p>

              <Badge variant={variant}>
                {recovery.percentage === null
                  ? "No data"
                  : `${recovery.percentage}%`}
              </Badge>
            </div>

            <ProgressBar
              value={recovery.percentage ?? 0}
              variant={
                variant === "neutral"
                  ? "primary"
                  : variant
              }
            />

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-background p-3">
                <p className="text-xs text-text-secondary">
                  Classes needed
                </p>

                <p className="text-xl font-bold text-primary">
                  {recovery.classesNeeded ?? "N/A"}
                </p>
              </div>

              <div className="rounded-lg bg-background p-3">
                <p className="text-xs text-text-secondary">
                  Classes can miss
                </p>

                <p className="text-xl font-bold text-success">
                  {recovery.classesCanMiss}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}   