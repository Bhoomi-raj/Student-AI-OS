import {
  Clock,
  BookOpen,
  Timer,
  Activity,
} from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";

import {
  formatStudyDuration,
} from "../../utils/productivityUtils";

function SessionSummary({ statistics }) {
  const items = [
    {
      label: "Total Study Time",
      value: formatStudyDuration(
        statistics.totalMinutes
      ),
      icon: Clock,
    },
    {
      label: "Average Session Duration",
      value: formatStudyDuration(
        statistics.averageMinutes
      ),
      icon: Activity,
    },
    {
      label: "Manual Sessions",
      value: statistics.manualSessions,
      icon: BookOpen,
    },
    {
      label: "Pomodoro Sessions",
      value: statistics.pomodoroSessions,
      icon: Timer,
    },
  ];

  return (
    <Card>

      <SectionHeader
        title="Session Summary"
        subtitle="Your overall study activity"
        icon={Activity}
      />

      <div className="divide-y divide-border mt-4">

        {items.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex items-center gap-3 py-4"
            >

              <div className="w-10 h-10 rounded-lg bg-primary-light text-primary flex items-center justify-center shrink-0">

                <Icon size={19} />

              </div>

              <div className="flex-1">

                <p className="text-xs text-text-secondary">
                  {item.label}
                </p>

                <p className="font-semibold mt-1">
                  {item.value}
                </p>

              </div>

            </div>
          );
        })}

      </div>

    </Card>
  );
}

export default SessionSummary;