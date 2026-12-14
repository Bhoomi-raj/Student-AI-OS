
import useDashboard from "../../hooks/useDashboard";
import MLInsights from "../../components/ml/MLInsights";
import WelcomeBanner from "../../components/dashboard/WelcomeBanner";
import DashboardStats from "../../components/dashboard/DashboardStats";
import TodayTimetable from "../../components/dashboard/TodayTimetable";
import UpcomingExams from "../../components/dashboard/UpcomingExams";
import StudyProgress from "../../components/dashboard/StudyProgress";
import PendingTasks from "../../components/dashboard/PendingTasks";
import QuickActions from "../../components/dashboard/QuickActions";
import AIInsights from "../../components/dashboard/AIInsights";
import DashboardSkeleton from "../../components/dashboard/DashboardSkeleton";

import ErrorState from "../../components/ui/ErrorState";
import EmptyState from "../../components/ui/EmptyState";

function Dashboard() {
  <MLInsights />
  const {
    data,
    loading,
    error,
    taskError,
    toggleTask,
    retry,
  } = useDashboard();

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <ErrorState
        title="Unable to load dashboard"
        message={error}
        onRetry={retry}
      />
    );
  }

  if (!data) {
    return (
      <EmptyState
        title="No dashboard data available"
        description="Try loading your dashboard again."
        actionLabel="Reload dashboard"
        onAction={retry}
      />
    );
  }

  return (
    <div className="space-y-4 lg:space-y-6 min-w-0">

      <WelcomeBanner
        student={data.student}
        timetable={data.timetable}
      />

      <DashboardStats
        statistics={data.statistics}
      />

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 lg:gap-6">

        <div className="xl:col-span-3 min-w-0">
          <TodayTimetable
            timetable={data.timetable}
          />
        </div>

        <div className="xl:col-span-2 min-w-0">
          <UpcomingExams
            exams={data.upcomingExams}
          />
        </div>

      </div>

      {taskError && (
        <div
          role="alert"
          className="bg-danger-light text-danger
            rounded-lg p-3 text-sm"
        >
          {taskError}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 lg:gap-6">

        <div className="xl:col-span-3 min-w-0">
          <StudyProgress
            studyProgress={data.studyProgress}
          />
        </div>

        <div className="xl:col-span-2 min-w-0">
          <PendingTasks
            tasks={data.tasks}
            onToggleTask={toggleTask}
          />
        </div>

      </div>

      <QuickActions />

      <AIInsights
        insights={data.aiInsights}
      />

    </div>
  );
}

export default Dashboard;
