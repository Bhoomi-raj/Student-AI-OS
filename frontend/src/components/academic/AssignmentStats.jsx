import {
  ClipboardList,
  Clock,
  CircleCheck,
  TriangleAlert,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

import {
  getAssignmentStatistics,
} from "../../utils/assignmentUtils";

function AssignmentStats({ assignments = [] }) {
  const stats = getAssignmentStatistics(assignments);

  return (
    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 xl:grid-cols-4 gap-4">

      <StatsCard
        title="Total Assignments"
        value={stats.total}
        description="Semester coursework"
        icon={ClipboardList}
        variant="primary"
      />

      <StatsCard
        title="Pending Assignments"
        value={stats.pending + stats.inProgress}
        description={`${stats.inProgress} in progress`}
        icon={Clock}
        variant="warning"
      />

      <StatsCard
        title="Completed"
        value={stats.completed}
        description="Submitted or graded"
        icon={CircleCheck}
        variant="success"
      />

      <StatsCard
        title="Overdue"
        value={stats.overdue}
        description="Missed deadlines"
        icon={TriangleAlert}
        variant="danger"
      />

    </div>
  );
}

export default AssignmentStats;