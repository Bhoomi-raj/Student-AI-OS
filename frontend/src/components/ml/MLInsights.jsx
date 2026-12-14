import {
  Brain,
  TrendingUp,
  AlertTriangle,
  BookOpen,
  RefreshCw,
} from "lucide-react";

import useMLInsights from "../../hooks/useMLInsights";

const riskColors = {
  critical: "text-red-500",
  high: "text-orange-500",
  medium: "text-yellow-500",
  low: "text-green-500",
  unknown: "text-gray-500",
};

function Panel({ title, icon: Icon, children }) {
  return (
    <div className="rounded-xl border border-gray-500/20 p-5">

      <div className="flex items-center gap-2 mb-5">
        <Icon size={20} />

        <h3 className="font-semibold">
          {title}
        </h3>
      </div>

      <div className="space-y-4">
        {children}
      </div>

    </div>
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
    return <p>Analyzing student records...</p>;
  }

  if (error) {
    return (
      <div className="rounded-xl border p-5">
        <p>{error}</p>

        <button onClick={refresh}>
          Retry
        </button>
      </div>
    );
  }

  if (!data) return null;

  return (
    <section className="space-y-5">

      <div className="flex items-center justify-between">

        <div className="flex items-center gap-2">
          <Brain size={24} />

          <h2 className="text-xl font-bold">
            Intelligent Student Insights
          </h2>
        </div>

        <button
          onClick={refresh}
          aria-label="Refresh insights"
        >
          <RefreshCw size={18} />
        </button>

      </div>

      {data.total_subjects === 0 ? (
        <p>
          Add subjects to your ongoing semester
          to generate personalized insights.
        </p>
      ) : (

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">

          <Panel
            title="Performance Prediction"
            icon={TrendingUp}
          >

            {data.performance_predictions.map(
              (item) => (

                <div
                  key={item.subject_id}
                  className="border-b border-gray-500/20 pb-3"
                >

                  <p className="font-medium">
                    {item.subject_name}
                  </p>

                  {item.available ? (
                    <>
                      <p className="text-2xl font-bold">
                        {item.predicted_percentage}%
                      </p>

                      <p className="text-sm opacity-70">
                        Trend: {item.trend}
                      </p>

                      <p className="text-xs opacity-60">
                        Validation MAE:
                        {" "}{item.validation_mae}
                        {" "}percentage points
                      </p>
                    </>
                  ) : (
                    <p className="text-sm opacity-70">
                      More exam records required
                      ({item.records_used}/5)
                    </p>
                  )}

                </div>

              )
            )}

          </Panel>

          <Panel
            title="Attendance Risk"
            icon={AlertTriangle}
          >

            {data.attendance_risks.map(
              (item) => (

                <div
                  key={item.subject_id}
                  className="border-b border-gray-500/20 pb-3"
                >

                  <p className="font-medium">
                    {item.subject_name}
                  </p>

                  <p className="text-2xl font-bold">
                    {item.attendance_percentage == null
                      ? "N/A"
                      : `${item.attendance_percentage}%`}
                  </p>

                  <p
                    className={
                      riskColors[item.risk_level]
                    }
                  >
                    {item.risk_level.toUpperCase()}
                  </p>

                  {item.classes_required > 0 && (
                    <p className="text-sm">
                      Attend next
                      {" "}{item.classes_required}
                      {" "}classes to reach 75%.
                    </p>
                  )}

                </div>

              )
            )}

          </Panel>

          <Panel
            title="Study Recommendations"
            icon={BookOpen}
          >

            {data.study_recommendations.map(
              (item) => (

                <div
                  key={item.subject_id}
                  className="border-b border-gray-500/20 pb-3"
                >

                  <p className="font-medium">
                    {item.subject_name}
                  </p>

                  <p className="text-xl font-bold">
                    {item.recommended_minutes} min
                  </p>

                  <p
                    className={
                      riskColors[item.priority]
                    }
                  >
                    {item.priority.toUpperCase()}
                    {" "}priority
                  </p>

                  <div className="h-2 bg-gray-500/20 rounded-full mt-2">

                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{
                        width: `${item.priority_score}%`,
                      }}
                    />

                  </div>

                </div>

              )
            )}

          </Panel>

        </div>

      )}

      <p className="text-xs opacity-60">
        Predictions are experimental estimates.
        Study recommendations are based on recorded
        marks, attendance, assignments and exam dates.
      </p>

    </section>
  );
}