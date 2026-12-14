
import {
  GraduationCap,
  CalendarDays,
  Pencil,
  Trash2,
  CircleCheck,
  Play,
  ArrowRight,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import Button from "../ui/Button";

import {
  getSemesterStatusVariant,
} from "../../utils/semesterUtils";

function SemesterCard({
  semester,
  selected,
  onSelect,
  onEdit,
  onDelete,
  onActivate,
  onFinalize,
  saving = false,
  hasActiveSemester = false,
}) {
  const isActive = semester.status === "active";
  const isUpcoming = semester.status === "upcoming";

  return (
    <Card
      className={`space-y-4 ${
        selected ? "ring-2 ring-primary" : ""
      }`}
    >

      <div className="flex items-start gap-3">

        <div className="w-12 h-12 rounded-xl bg-primary-light text-primary flex items-center justify-center shrink-0">

          <GraduationCap size={25} />

        </div>

        <div className="flex-1">

          <h3 className="font-semibold">
            Semester {semester.number}
          </h3>

          <div className="flex items-center gap-1 text-xs text-text-secondary mt-1">

            <CalendarDays size={14} />

            {semester.academicYear}

          </div>

        </div>

        <Badge
          variant={getSemesterStatusVariant(
            semester.status
          )}
          className="capitalize"
        >
          {semester.status}
        </Badge>

      </div>

      <div className="bg-background rounded-lg p-4">

        <p className="text-xs text-text-secondary">
          Semester Grade Point Average
        </p>

        <p className="text-2xl font-bold text-primary mt-1">

          {semester.sgpa != null
            ? Number(semester.sgpa).toFixed(2)
            : "—"}

          <span className="text-sm font-normal text-text-muted">
            {" "}/ 10
          </span>

        </p>

      </div>

      {selected && (
        <p className="text-xs text-primary font-medium">
          Currently viewing this semester
        </p>
      )}

      <div className="flex flex-wrap gap-2">

        <Button
          variant="outline"
          size="sm"
          icon={ArrowRight}
          disabled={saving || selected}
          onClick={() => onSelect(semester.id)}
        >
          View Records
        </Button>

        {isActive && (

          <Button
            size="sm"
            icon={CircleCheck}
            disabled={saving}
            onClick={() => onFinalize(semester)}
          >
            Finalize
          </Button>

        )}

        {isUpcoming && (

          <Button
            size="sm"
            icon={Play}
            disabled={saving || hasActiveSemester}
            onClick={() => onActivate(semester)}
          >
            Activate
          </Button>

        )}

      </div>

      {isUpcoming && hasActiveSemester && (
        <p className="text-xs text-text-secondary">
          Complete the active semester before activation.
        </p>
      )}

      <div className="flex justify-end gap-2 border-t border-border pt-3">

        <button
          type="button"
          aria-label="Edit semester"
          disabled={saving}
          onClick={() => onEdit(semester)}
          className="p-2 rounded-lg text-primary hover:bg-primary-light"
        >
          <Pencil size={18} />
        </button>

        {isUpcoming && (

          <button
            type="button"
            aria-label="Delete semester"
            disabled={saving}
            onClick={() => onDelete(semester)}
            className="p-2 rounded-lg text-danger hover:bg-danger-light"
          >
            <Trash2 size={18} />
          </button>

        )}

      </div>

    </Card>
  );
}

export default SemesterCard;
