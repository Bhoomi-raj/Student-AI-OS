
import {
  Map,
  CalendarDays,
  Clock,
  Trash2,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import ProgressBar from "../ui/ProgressBar";

import {
  getRoadmapProgress,
  getRoadmapStatus,
  getRoadmapMilestones,
  getCareerRoleLabel,
} from "../../utils/roadmapUtils";

import {
  roadmapStatusVariants,
} from "../../constants/roadmapOptions";

function RoadmapCard({
  roadmap,
  selected,
  onSelect,
  onDelete,
  saving = false,
}) {
  const progress = getRoadmapProgress(roadmap);

  const status = getRoadmapStatus(roadmap);

  const milestones = getRoadmapMilestones(roadmap);

  const completed = milestones.filter(
    (item) => item.status === "completed"
  ).length;

  return (
    <Card
      className={`space-y-4 ${
        selected ? "ring-2 ring-primary" : ""
      }`}
    >

      <div className="flex items-start gap-3">

        <div className="bg-primary-light text-primary p-3 rounded-xl">
          <Map size={22} />
        </div>

        <div className="flex-1 min-w-0">

          <h3 className="font-semibold break-words">
            {roadmap.title}
          </h3>

          <p className="text-xs text-text-secondary mt-1">
            {getCareerRoleLabel(roadmap.role)}
          </p>

        </div>

        <button
          type="button"
          aria-label="Delete roadmap"
          disabled={saving}
          onClick={() => onDelete(roadmap)}
          className="text-text-muted hover:text-danger"
        >
          <Trash2 size={18} />
        </button>

      </div>

      <Badge variant={roadmapStatusVariants[status]}>
        {status}
      </Badge>

      <div className="flex flex-wrap gap-4 text-sm text-text-secondary">

        <span className="flex items-center gap-1">
          <CalendarDays size={15} />
          {roadmap.durationWeeks} weeks
        </span>

        <span className="flex items-center gap-1">
          <Clock size={15} />
          {roadmap.dailyHours} hrs/day
        </span>

      </div>

      <div className="space-y-2">

        <div className="flex justify-between text-sm">

          <span className="text-text-secondary">
            {completed}/{milestones.length} milestones
          </span>

          <span className="font-semibold text-primary">
            {progress}%
          </span>

        </div>

        <ProgressBar value={progress} />

      </div>

      <Button
        variant={selected ? "primary" : "outline"}
        className="w-full"
        onClick={() => onSelect(roadmap.id)}
      >
        {selected ? "Viewing Roadmap" : "View Roadmap"}
      </Button>

    </Card>
  );
}

export default RoadmapCard;
