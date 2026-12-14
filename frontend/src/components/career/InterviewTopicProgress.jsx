
import { ChartColumn } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import ProgressBar from "../ui/ProgressBar";

function InterviewTopicProgress({ topics = [] }) {
  return (
    <Card>

      <SectionHeader
        title="Topic Preparation"
        subtitle="Track your technical and HR preparation"
        icon={ChartColumn}
      />

      <div className="space-y-5 mt-5">

        {topics.map((topic) => (
          <div
            key={topic.category}
            className="space-y-2"
          >

            <div className="flex justify-between gap-3">

              <p className="text-sm font-medium">
                {topic.label}
              </p>

              <span className="text-sm text-primary font-semibold">
                {topic.progress}%
              </span>

            </div>

            <ProgressBar
              value={topic.progress}
              variant={
                topic.progress === 100
                  ? "success"
                  : "primary"
              }
            />

            <div className="flex flex-wrap justify-between gap-2 text-xs text-text-secondary">

              <span>
                {topic.prepared}/{topic.total} prepared
              </span>

              <span>
                Mock score: {
                  topic.averageScore === null
                    ? "N/A"
                    : `${topic.averageScore}%`
                }
              </span>

            </div>

          </div>
        ))}

      </div>

    </Card>
  );
}

export default InterviewTopicProgress;
