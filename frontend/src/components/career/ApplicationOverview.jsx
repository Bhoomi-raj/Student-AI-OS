import { BriefcaseBusiness } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import ProgressBar from "../ui/ProgressBar";

function ApplicationOverview({ statistics }) {
  const stages = [
    { label: "Applied", key: "applied", variant: "primary" },
    { label: "Assessment", key: "assessment", variant: "info" },
    { label: "Interview", key: "interview", variant: "warning" },
    { label: "Offer", key: "offer", variant: "success" },
    { label: "Rejected", key: "rejected", variant: "danger" },
    { label: "Withdrawn", key: "withdrawn", variant: "neutral" },
  ];

  return (
    <Card>

      <SectionHeader
        title="Application Tracker"
        subtitle={`${statistics.total} total applications`}
        icon={BriefcaseBusiness}
        actionLabel="View all"
        actionPath="/career/applications"
      />

      <div className="space-y-5 mt-5">

        {stages.map((stage) => (
          <div key={stage.key}>

            <div className="flex justify-between text-sm mb-2">

              <span>{stage.label}</span>

              <span className="font-semibold">
                {statistics[stage.key]}
              </span>

            </div>

            <ProgressBar
              value={statistics[stage.key]}
              max={Math.max(1, statistics.total)}
              variant={
                stage.variant === "neutral"
                  ? "primary"
                  : stage.variant
              }
            />

          </div>
        ))}

      </div>

    </Card>
  );
}

export default ApplicationOverview; 