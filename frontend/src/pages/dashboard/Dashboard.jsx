import MLInsights from "../../components/ml/MLInsights";
import useDashboard from "../../hooks/useDashboard";
import TodayTimetable from "../../components/dashboard/TodayTimetable";
import AIInsights from "../../components/dashboard/AIInsights";
import StudyProgress from "../../components/dashboard/StudyProgress";
import UpcomingExams from "../../components/dashboard/UpcomingExams";
import WelcomeBanner from "../../components/dashboard/WelcomeBanner";
import DashboardStats from "../../components/dashboard/DashboardStats";
import PendingTasks from "../../components/dashboard/PendingTasks";
import QuickActions from "../../components/dashboard/QuickActions";
import DashboardSkeleton from "../../components/dashboard/DashboardSkeleton";

import ErrorState from "../../components/ui/ErrorState";
import EmptyState from "../../components/ui/EmptyState";

function Dashboard() {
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

    {!data.availability.timetable ? (
      <ErrorState
        title="Unable to load timetable"
        message="Please try again."
        onRetry={retry}
      />
    ) : !data.activeSemester ? (
      <EmptyState
        title="No active semester"
        description="Activate a semester to view today's classes."
      />
    ) : (
      <TodayTimetable
        timetable={data.timetable}
      />
    )}

  </div>

  <div className="xl:col-span-2 min-w-0">

    {!data.availability.examDetails ? (
      <ErrorState
        title="Unable to load exams"
        message="Please try again."
        onRetry={retry}
      />
    ) : !data.activeSemester ? (
      <EmptyState
        title="No active semester"
        description="Activate a semester to view upcoming exams."
      />
    ) : (
      <UpcomingExams
        exams={data.upcomingExams}
      />
    )}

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

          
{data.availability.dailyStudyBreakdown ? (
  <StudyProgress
    studyProgress={data.studyProgress}
  />
) : (
  <ErrorState
    title="Unable to load study progress"
    message="Your study sessions could not be loaded."
    onRetry={retry}
  />
)}


        </div>

        <div className="xl:col-span-2 min-w-0">

          {data.availability.tasks ? (
            <PendingTasks
              tasks={data.tasks.filter(
                (task) => task.status !== "cancelled"
              )}
              onToggleTask={toggleTask}
            />
          ) : (
            <ErrorState
              title="Unable to load tasks"
              message="Please try again."
              onRetry={retry}
            />
          )}

        </div>

      </div>

      
<QuickActions />

{/* Intelligent Student Insights */}

<MLInsights />

{/* AI Recommendations */}

{data.availability.aiInsights ? (
  <AIInsights
    insights={data.aiInsights}
  />
) : (
  <ErrorState
    title="Unable to load AI insights"
    message="Your recommendations could not be retrieved."
    onRetry={retry}
  />
)}


    </div>
  );
}

export default Dashboard;
