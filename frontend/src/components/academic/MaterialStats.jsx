
import {
  FolderOpen,
  FileText,
  Bookmark,
  Link2,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

import {
  getMaterialStatistics,
} from "../../utils/materialUtils";

function MaterialStats({ materials = [] }) {
  const stats = getMaterialStatistics(materials);

  return (
    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 xl:grid-cols-4 gap-4">

      <StatsCard
        title="Total Materials"
        value={stats.total}
        description="Semester resources"
        icon={FolderOpen}
        variant="primary"
      />

      <StatsCard
        title="Notes"
        value={stats.notes}
        description="Study notes"
        icon={FileText}
        variant="success"
      />

      <StatsCard
        title="Bookmarked"
        value={stats.bookmarked}
        description="Important resources"
        icon={Bookmark}
        variant="warning"
      />

      <StatsCard
        title="Resource Links"
        value={stats.links}
        description="Accessible resource URLs"
        icon={Link2}
        variant="primary"
      />

    </div>
  );
}

export default MaterialStats;
