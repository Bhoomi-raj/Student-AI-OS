
import {
  Code2,
  Pencil,
  Trash2,
  Target,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import ProgressBar from "../ui/ProgressBar";

import {
  skillLevelVariants,
} from "../../constants/skillOptions";

import {
  getSkillLevel,
  getSkillGap,
  getSkillCategoryLabel,
} from "../../utils/skillUtils";

function SkillCard({
  skill,
  onEdit,
  onDelete,
  saving = false,
}) {
  const level = getSkillLevel(skill.proficiency);
  const gap = getSkillGap(skill);

  return (
    <Card className="flex flex-col gap-4">

      <div className="flex justify-between items-start">

        <div className="p-3 rounded-xl bg-primary-light text-primary">
          <Code2 size={22} />
        </div>

        <div className="flex gap-1">

          <button
            type="button"
            title="Edit skill"
            aria-label={`Edit ${skill.name}`}
            disabled={saving}
            onClick={() => onEdit(skill)}
            className="p-2 rounded-lg text-text-secondary hover:bg-background hover:text-primary disabled:opacity-50"
          >
            <Pencil size={16} />
          </button>

          <button
            type="button"
            title="Delete skill"
            aria-label={`Delete ${skill.name}`}
            disabled={saving}
            onClick={() => onDelete(skill)}
            className="p-2 rounded-lg text-text-secondary hover:bg-danger-light hover:text-danger disabled:opacity-50"
          >
            <Trash2 size={16} />
          </button>

        </div>

      </div>

      <div>
        <h3 className="font-bold text-lg break-words">
          {skill.name}
        </h3>

        <p className="text-xs text-text-secondary mt-1">
          {getSkillCategoryLabel(skill.category)}
        </p>
      </div>

      <div>
        <Badge variant={skillLevelVariants[level]}>
          <span className="capitalize">{level}</span>
        </Badge>
      </div>

      <div className="space-y-2">

        <div className="flex justify-between text-sm">
          <span className="text-text-secondary">
            Current Proficiency
          </span>

          <span className="font-semibold">
            {skill.proficiency}%
          </span>
        </div>

        <ProgressBar
          value={skill.proficiency}
          variant={
            skill.proficiency >= 80
              ? "success"
              : "primary"
          }
        />

      </div>

      <div className="flex flex-wrap justify-between gap-2 text-xs">

        <span className="flex items-center gap-1 text-text-secondary">
          <Target size={14} />
          Target: {skill.targetProficiency}%
        </span>

        <span className={
          gap === 0
            ? "text-success font-medium"
            : "text-warning font-medium"
        }>
          {gap === 0
            ? "Target achieved"
            : `Gap: ${gap}%`}
        </span>

      </div>

      {skill.description && (
        <p className="text-sm text-text-secondary break-words">
          {skill.description}
        </p>
      )}

    </Card>
  );
}

export default SkillCard;
