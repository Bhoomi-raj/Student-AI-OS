
import { BriefcaseBusiness } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";

function ApplicationAnalytics({ statistics }) {
  const metrics = [
    {
      label: "Companies",
      value: statistics.companies,
    },
    {
      label: "Submitted",
      value: statistics.submitted,
    },
    {
      label: "Active",
      value: statistics.active,
    },
    {
      label: "Offers",
      value: statistics.offers,
    },
  ];

  return (
    <Card>

      <SectionHeader
        title="Application Pipeline"
        subtitle="Current distribution of application stages"
        icon={BriefcaseBusiness}
        actionLabel="Applications"
        actionPath="/career/applications"
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">

        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="bg-background rounded-lg p-3 text-center"
          >

            <p className="text-xl font-bold">
              {metric.value}
            </p>

            <p className="text-xs text-text-secondary">
              {metric.label}
            </p>

          </div>
        ))}

      </div>

      <div className="space-y-4 mt-6">

        {statistics.distribution.map((stage) => {
          const progress = statistics.total
            ? stage.value / statistics.total * 100
            : 0;

          return (
            <div
              key={stage.status}
              className="space-y-2"
            >

              <div className="flex justify-between text-sm">

                <span>{stage.name}</span>

                <span className="font-semibold">
                  {stage.value}
                </span>

              </div>

              <div className="h-2 bg-background rounded-full">

                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${progress}%`,
                    backgroundColor: stage.color,
                  }}
                />

              </div>

            </div>
          );
        })}

      </div>

      <div className="mt-6 bg-success-light rounded-xl p-4">

        <p className="text-xs text-success">
          Current Offer Share
        </p>

        <p className="text-2xl font-bold text-success mt-1">
          {statistics.offerShare === null
            ? "—"
            : `${statistics.offerShare}%`}
        </p>

        <p className="text-xs text-text-secondary mt-1">
          Offers divided by submitted applications
        </p>

      </div>

    </Card>
  );
}

export default ApplicationAnalytics;
