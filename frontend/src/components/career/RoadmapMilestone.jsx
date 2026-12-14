
import { useState } from "react";

import {
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Select from "../ui/Select";

import {
  milestoneStatuses,
  milestoneStatusVariants,
} from "../../constants/roadmapOptions";

import {
  getLocalDate,
  formatAttendanceDate,
} from "../../utils/attendanceUtils";

function RoadmapMilestone({
  milestone,
  onUpdate,
  saving = false,
}) {
  const [expanded, setExpanded] = useState(false);

  const [notes, setNotes] = useState(
    milestone.notes || ""
  );

  const overdue =
    milestone.status !== "completed" &&
    milestone.dueDate < getLocalDate();

  return (
    <div className="border border-border rounded-xl p-4 space-y-3">

      <div className="flex items-start gap-3">

        <input
          type="checkbox"
          aria-label={`Complete ${milestone.title}`}
          checked={milestone.status === "completed"}
          disabled={saving}
          onChange={(event) =>
            onUpdate(milestone.id, {
              status: event.target.checked
                ? "completed"
                : "not_started",
            })
          }
          className="accent-primary mt-1 w-4 h-4"
        />

        <div className="flex-1">

          <h4 className={`font-medium text-sm ${
            milestone.status === "completed"
              ? "line-through text-text-muted"
              : ""
          }`}>
            {milestone.title}
          </h4>

          <p className="text-xs text-text-secondary mt-1">
            {milestone.description}
          </p>

        </div>

        <button
          type="button"
          aria-label="Toggle milestone details"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="text-text-muted"
        >
          {expanded
            ? <ChevronUp size={18} />
            : <ChevronDown size={18} />}
        </button>

      </div>

      <div className="flex flex-wrap items-center gap-2">

        <Badge
          variant={
            milestoneStatusVariants[milestone.status]
          }
        >
          {milestoneStatuses.find(
            (item) => item.value === milestone.status
          )?.label}
        </Badge>

        <span className={`text-xs ${
          overdue
            ? "text-danger"
            : "text-text-secondary"
        }`}>
          Due: {formatAttendanceDate(milestone.dueDate)}
        </span>

        {overdue && (
          <Badge variant="danger">Overdue</Badge>
        )}

      </div>

      {expanded && (
        <div className="border-t border-border pt-4 space-y-4">

          <Select
            label="Milestone Status"
            options={milestoneStatuses}
            value={milestone.status}
            disabled={saving}
            onChange={(event) =>
              onUpdate(milestone.id, {
                status: event.target.value,
              })
            }
          />

          {milestone.resourceUrl && (
            <a
              href={milestone.resourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
            >
              Learning Resource
              <ExternalLink size={14} />
            </a>
          )}

          <label className="text-sm font-medium">

            Learning Notes

            <textarea
              rows={3}
              value={notes}
              maxLength={5000}
              disabled={saving}
              onChange={(event) =>
                setNotes(event.target.value)
              }
              placeholder="What did you learn?"
              className="block w-full mt-2 border border-border rounded-lg p-3 text-sm outline-none focus:border-primary"
            />

          </label>

          <Button
            size="sm"
            disabled={
              saving ||
              notes === (milestone.notes || "")
            }
            onClick={() =>
              onUpdate(milestone.id, { notes })
            }
          >
            Save Notes
          </Button>

        </div>
      )}

    </div>
  );
}

export default RoadmapMilestone;
