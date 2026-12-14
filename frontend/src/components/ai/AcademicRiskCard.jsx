import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

import Badge from "../ui/Badge";

export default function AcademicRiskCard({
  risks = [],
}) {
  const highRisks = risks.filter(
    (risk) => risk.level === "high"
  ).length;

  const mediumRisks = risks.filter(
    (risk) => risk.level === "medium"
  ).length;

  return (
    <section className="space-y-4">
      <h3 className="flex items-center gap-2 font-semibold">
        <ShieldAlert
          size={20}
          className="text-primary"
        />

        Academic Risk Analysis
      </h3>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-danger-light p-4">
          <p className="text-xs text-danger">
            High Risks
          </p>

          <p className="text-2xl font-bold text-danger">
            {highRisks}
          </p>
        </div>

        <div className="rounded-xl bg-warning-light p-4">
          <p className="text-xs text-warning">
            Needs Attention
          </p>

          <p className="text-2xl font-bold text-warning">
            {mediumRisks}
          </p>
        </div>
      </div>

      {!risks.length && (
        <div className="flex items-center gap-2 rounded-lg bg-success-light p-3 text-sm text-success">
          <CheckCircle size={18} />

          No risks identified in available records.
        </div>
      )}

      {risks.map((risk, index) => (
        <div
          key={`${risk.type}-${index}`}
          className="flex items-start gap-3 rounded-xl border border-border p-3"
        >
          <AlertTriangle
            size={18}
            className={
              risk.level === "high"
                ? "shrink-0 text-danger"
                : "shrink-0 text-warning"
            }
          />

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">
              {risk.title}
            </p>

            <p className="mt-1 text-xs text-text-secondary">
              {risk.description}
            </p>
          </div>

          <Badge
            variant={
              risk.level === "high"
                ? "danger"
                : "warning"
            }
          >
            {risk.level}
          </Badge>
        </div>
      ))}
    </section>
  );
}