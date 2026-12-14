
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";

import useProductivity from "../../hooks/useProductivity";

import ProductivityBanner from "../../components/productivity/ProductivityBanner";
import ProductivityStats from "../../components/productivity/ProductivityStats";
import TodayTasks from "../../components/productivity/TodayTasks";
import FocusPreview from "../../components/productivity/FocusPreview";
import WeeklyActivity from "../../components/productivity/WeeklyActivity";
import GoalOverview from "../../components/productivity/GoalOverview";

import {
  getProductivityStatistics,
} from "../../utils/productivityUtils";

function ProductivityOverview() {
  const {
    data,
    saving,
    changeTaskStatus,
  } = useProductivity();

  const statistics = useMemo(
    () => getProductivityStatistics(data),
    [data]
  );

  return (
    <div className="space-y-6 min-w-0">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h2 className="text-xl font-bold">
            Productivity Overview
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Manage your time and track your daily progress.
          </p>

        </div>

        <Link
          to="/productivity/tasks?action=add-task"
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-2.5 rounded-lg text-sm font-medium"
        >
          <Plus size={18} />

          New Task

        </Link>

      </div>

      <ProductivityBanner
        todayMinutes={statistics.todayMinutes}
        dailyGoal={data.settings.dailyStudyGoal}
      />

      <ProductivityStats
        statistics={statistics}
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        <TodayTasks
          tasks={data.tasks}
          saving={saving}
          onStatusChange={changeTaskStatus}
        />

        <FocusPreview />    

      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        <WeeklyActivity
          activity={statistics.weeklyActivity}
          weeklyMinutes={statistics.weeklyMinutes}
          dailyGoal={data.settings.dailyStudyGoal}
        />

        <GoalOverview
          goals={data.goals}
        />

      </div>

    </div>
  );
}

export default ProductivityOverview;
