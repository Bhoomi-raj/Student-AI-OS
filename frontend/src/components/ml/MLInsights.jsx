
import {
  Brain,
  TrendingUp,
  AlertTriangle,
  BookOpen,
  RefreshCw,
  Database,
} from "lucide-react";

import useMLInsights from "../../hooks/useMLInsights";

import Card from "../ui/Card";
import Badge from "../ui/Badge";

const riskVariants = {
  critical: "danger",
  high: "danger",
  medium: "warning",
  low: "success",
  unknown: "neutral",
};

function RiskBadge({ level }) {
  const normalized = String(
    level ?? "unknown"
  ).toLowerCase();

  return (
    <Badge
      variant={
        riskVariants[normalized] ?? "neutral"
      }
    >
      {normalized.toUpperCase()}
    </Badge>
  );
}

function Panel({ title, icon: Icon, children }) {
  return (
    <div className="rounded-xl border border-border
      bg-background p-4 min-w-0">

      <div className="flex items-center gap-3 mb-5">

        <div className="w-10 h-10 rounded-lg
          bg-primary-light text-primary
          flex items-center justify-center shrink-0">

          <Icon size={20} />

        </div>

        <h3 className="text-sm font-semibold
          text-text-primary">

          {title}

        </h3>

      </div>

      <div className="space-y-4">
        {children}
      </div>

    </div>
  );
}

function EmptyPanel({ message }) {
  return (
    <p className="text-xs text-text-secondary
      py-5 text-center">
      {message}
    </p>
  );
}

export default function MLInsights() {
  const {
    data,
    loading,
    error,
    refresh,
  } = useMLInsights();

  if (loading) {
    return (
      <Card>

        <div className="flex items-center gap-3">

          <RefreshCw
            size={20}
            className="animate-spin text-primary"
          />

          <p className="text-sm text-text-secondary">
            Analyzing student records...
          </p>

        </div>

      </Card>
    );
  }

  if (error) {
    return (
      <Card>

        <div role="alert" className="space-y-3">

          <h3 className="font-semibold text-text-primary">
            Unable to load intelligent insights
          </h3>

          <p className="text-sm text-text-secondary">
            {error}
          </p>

          <button
            type="button"
            onClick={refresh}
            className="text-sm font-semibold
              text-primary hover:underline"
          >
            Try again
          </button>

        </div>

      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <EmptyPanel
          message="Intelligent insights are currently unavailable."
        />
      </Card>
    );
  }

  const predictions =
    data.performance_predictions ?? [];

  const attendanceRisks =
    data.attendance_risks ?? [];

  const recommendations =
    data.study_recommendations ?? [];

  return (
    <Card className="min-w-0">

      {/* Section Header */}

      <div className="flex items-center
        justify-between gap-3 mb-6">

        <div className="flex items-center gap-3">

          <div className="w-11 h-11 rounded-xl
            bg-primary-light text-primary
            flex items-center justify-center shrink-0">

            <Brain size={24} />

          </div>

          <div>

            <h2 className="text-lg font-bold
              text-text-primary">

              Intelligent Student Insights

            </h2>

            <p className="text-xs text-text-secondary
              mt-1">

              Personalized academic and study analysis

            </p>

          </div>

        </div>

        <button
          type="button"
          onClick={refresh}
          aria-label="Refresh insights"
          title="Refresh insights"
          className="w-9 h-9 rounded-lg border
            border-border flex items-center
            justify-center text-text-secondary
            hover:bg-background shrink-0"
        >
          <RefreshCw size={17} />
        </button>

      </div>

      {data.total_subjects === 0 ? (

        <div className="flex flex-col items-center
          justify-center py-12 gap-3">

          <Database
            size={36}
            className="text-text-muted"
          />

          <h3 className="text-sm font-semibold">
            Insufficient academic data
          </h3>

          <p className="text-xs text-text-secondary
            text-center max-w-sm">

            Add subjects to your active semester
            and record marks and attendance to
            receive personalized insights.

          </p>

        </div>

      ) : (

        <div className="grid grid-cols-1
          xl:grid-cols-3 gap-4">

          {/* PERFORMANCE PREDICTION */}

          <Panel
            title="Performance Prediction"
            icon={TrendingUp}
          >

            {predictions.length === 0 && (
              <EmptyPanel
                message="No performance predictions available."
              />
            )}

            {predictions.map((item) => (

              <div
                key={item.subject_id}
                className="border-b border-border
                  pb-4 last:border-b-0 last:pb-0"
              >

                <p className="text-sm font-semibold
                  text-text-primary">

                  {item.subject_name}

                </p>

                {item.available &&
                item.predicted_percentage != null ? (

                  <>

                    <p className="text-2xl font-bold
                      text-primary mt-2">

                      {item.predicted_percentage}%

                    </p>

                    <p className="text-xs
                      text-text-secondary mt-1">

                      Estimated performance

                    </p>

                    <p className="text-xs
                      text-text-secondary mt-2">

                      Trend: {item.trend ?? "Unknown"}

                    </p>

                    {item.validation_mae != null && (

                      <p className="text-xs
                        text-text-muted mt-1">

                        Validation MAE:{" "}
                        {item.validation_mae}{" "}
                        percentage points

                      </p>

                    )}

                  </>

                ) : (

                  <div className="mt-3">

                    <Badge variant="neutral">
                      Insufficient data
                    </Badge>

                    <p className="text-xs
                      text-text-secondary mt-2">

                      More exam records required.
                      {" "}({item.records_used ?? 0}/5)

                    </p>

                  </div>

                )}

              </div>

            ))}

          </Panel>

          {/* ATTENDANCE RISK */}

          <Panel
            title="Attendance Risk"
            icon={AlertTriangle}
          >

            {attendanceRisks.length === 0 && (
              <EmptyPanel
                message="No attendance analysis available."
              />
            )}

            {attendanceRisks.map((item) => (

              <div
                key={item.subject_id}
                className="border-b border-border
                  pb-4 last:border-b-0 last:pb-0"
              >

                <p className="text-sm font-semibold
                  text-text-primary">

                  {item.subject_name}

                </p>

                <div className="flex items-center
                  justify-between gap-2 mt-2">

                  <p className="text-2xl font-bold
                    text-text-primary">

                    {item.attendance_percentage == null
                      ? "N/A"
                      : `${item.attendance_percentage}%`}

                  </p>

                  <RiskBadge
                    level={item.risk_level}
                  />

                </div>

                {item.attendance_percentage == null ? (

                  <p className="text-xs
                    text-text-secondary mt-2">

                    No attendance records available.

                  </p>

                ) : item.classes_required > 0 ? (

                  <p className="text-xs
                    text-text-secondary mt-2">

                    Attend the next{" "}
                    {item.classes_required} classes
                    to reach the attendance target.

                  </p>

                ) : null}

              </div>

            ))}

          </Panel>

          {/* STUDY RECOMMENDATIONS */}

          <Panel
            title="Study Recommendations"
            icon={BookOpen}
          >

            {recommendations.length === 0 && (
              <EmptyPanel
                message="No study recommendations available."
              />
            )}

            {recommendations.map((item) => {

              const score = Number(
                item.priority_score
              );

              const validScore =
                item.priority_score != null &&
                Number.isFinite(score);

              const progress = validScore
                ? Math.min(100, Math.max(0, score))
                : null;

              return (

                <div
                  key={item.subject_id}
                  className="border-b border-border
                    pb-4 last:border-b-0 last:pb-0"
                >

                  <p className="text-sm font-semibold
                    text-text-primary">

                    {item.subject_name}

                  </p>

                  <div className="flex items-center
                    justify-between gap-2 mt-2">

                    <p className="text-xl font-bold
                      text-primary">

                      {item.recommended_minutes == null
                        ? "N/A"
                        : `${item.recommended_minutes} min`}

                    </p>

                    <RiskBadge
                      level={item.priority}
                    />

                  </div>

                  <p className="text-xs
                    text-text-secondary mt-1">

                    Suggested study duration

                  </p>

                  {progress != null && (

                    <div className="mt-3">

                      <div className="flex items-center
                        justify-between mb-2">

                        <span className="text-xs
                          text-text-secondary">

                          Priority score

                        </span>

                        <span className="text-xs
                          font-medium">

                          {Number(progress.toFixed(1))}/100

                        </span>

                      </div>

                      <div className="h-2 bg-surface
                        rounded-full overflow-hidden">

                        <div
                          className="h-full bg-primary
                            rounded-full transition-all"
                          style={{
                            width: `${progress}%`,
                          }}
                        />

                      </div>

                    </div>

                  )}

                </div>

              );

            })}

          </Panel>

        </div>

      )}

      {/* Transparency Note */}

      <div className="border-t border-border
        mt-5 pt-4">

        <p className="text-xs text-text-muted
          leading-relaxed">

          Performance predictions are experimental
          estimates, not guaranteed results.
          Attendance analysis and study recommendations
          use available academic records.

        </p>

      </div>

    </Card>
  );
}
