
import {
  ListTodo,
  Target,
  Timer,
  CalendarDays,
  Bell,
  Clock,
} from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";

import {
  formatStudyDuration,
} from "../../utils/productivityUtils";

function PerformanceBreakdown({ analytics }) {
  const items = [
    {
      title: "Tasks Completed",
      value:
        `${analytics.completedTasks}/${analytics.totalTasks}`,
      description:
        `${analytics.overdueTasks} currently overdue`,
      icon: ListTodo,
    },
    {
      title: "Goals Achieved",
      value:
        `${analytics.completedGoals}/${analytics.totalGoals}`,
      description: "Goals overlapping this period",
      icon: Target,
    },
    {
      title: "Pomodoro Sessions",
      value: analytics.pomodoroSessions,
      description: formatStudyDuration(
        analytics.pomodoroMinutes
      ),
      icon: Timer,
    },
    {
      title: "Study Plans Completed",
      value:
        `${analytics.completedPlans}/${analytics.totalPlans}`,
      description: "Saved daily study plans",
      icon: CalendarDays,
    },
    {
      title: "Reminders Completed",
      value:
        `${analytics.completedReminders}/${analytics.totalReminders}`,
      description: "Scheduled in this period",
      icon: Bell,
    },
    {
      title: "Average Daily Study",
      value: formatStudyDuration(
        analytics.averageDailyMinutes
      ),
      description:
        `${analytics.activeDays} active study days`,
      icon: Clock,
    },
  ];

  return (
    <Card>

      <SectionHeader
        title="Performance Breakdown"
        subtitle="Detailed productivity metrics"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">

        {items.map((item) => {

          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="border border-border rounded-xl p-4"
            >

              <div className="flex items-center gap-2 text-text-secondary">

                <Icon size={17} />

                <span className="text-xs">
                  {item.title}
                </span>

              </div>

              <p className="text-xl font-bold mt-3">
                {item.value}
              </p>

              <p className="text-xs text-text-muted mt-1">
                {item.description}
              </p>

            </div>
          );
        })}

      </div>

    </Card>
  );
}

export default PerformanceBreakdown;
