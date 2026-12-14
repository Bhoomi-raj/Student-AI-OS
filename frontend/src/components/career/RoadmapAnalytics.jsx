
import { Map } from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import EmptyState from "../ui/EmptyState";
import ProgressBar from "../ui/ProgressBar";
import SectionHeader from "../ui/SectionHeader";

function RoadmapAnalytics({ statistics }) {
  return (
    <Card>

      <SectionHeader
        title="Career Roadmap Progress"
        subtitle="Track your structured learning journey"
        icon={Map}
        actionLabel="View Roadmaps"
        actionPath="/career/roadmap"
      />

      <div className="grid grid-cols-3 gap-3 mt-5">

        {[
          {
            label: "Total",
            value: statistics.total,
          },
          {
            label: "Active",
            value: statistics.active,
          },
          {
            label: "Completed",
            value: statistics.completed,
          },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-background rounded-lg p-3 text-center"
          >

            <p className="text-xl font-bold">
              {item.value}
            </p>

            <p className="text-xs text-text-secondary">
              {item.label}
            </p>

          </div>
        ))}

      </div>

      {!statistics.records.length ? (
        <EmptyState
          title="No career roadmaps"
          description="Create a roadmap to start tracking your learning progress."
        />
      ) : (
        <div className="space-y-5 mt-6">

          {statistics.records.map((roadmap) => (
            <div
              key={roadmap.id}
              className="space-y-2"
            >

              <div className="flex flex-wrap items-center justify-between gap-2">

                <h4 className="text-sm font-medium">
                  {roadmap.title}
                </h4>

                <Badge
                  variant={
                    roadmap.status === "completed"
                      ? "success"
                      : roadmap.status === "paused"
                      ? "warning"
                      : "primary"
                  }
                >
                  {roadmap.status}
                </Badge>

              </div>

              <ProgressBar
                value={roadmap.progress}
                showLabel
              />

            </div>
          ))}

        </div>
      )}

    </Card>
  );
}

export default RoadmapAnalytics;
