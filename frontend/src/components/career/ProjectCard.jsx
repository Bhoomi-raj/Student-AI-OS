import {
  FolderCode,
  GitBranch,
  ExternalLink,
  Pencil,
  Trash2,
  Star,
  ListChecks,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import ProgressBar from "../ui/ProgressBar";

import {
  projectStatusVariants,
} from "../../constants/projectOptions";

import {
  getProjectProgress,
  getProjectCategoryLabel,
  getProjectStatusLabel,
} from "../../utils/projectUtils";

function ProjectCard({
  project,
  onEdit,
  onDelete,
  onFeature,
  onMilestones,
  saving = false,
}) {
  const progress = getProjectProgress(project);

  const milestones = project.milestones || [];

  const completed = milestones.filter(
    (milestone) => milestone.completed
  ).length;

  return (
    <Card className="flex flex-col gap-4">

      <div className="flex items-start justify-between">
        <div className="p-3 rounded-xl bg-primary-light text-primary">
          <FolderCode size={24} />
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            title="Feature project"
            aria-label="Toggle featured project"
            aria-pressed={project.featured}
            disabled={saving}
            onClick={() => onFeature(project.id)}
            className={`p-2 rounded-lg ${
              project.featured
                ? "text-warning"
                : "text-text-muted"
            }`}
          >
            <Star
              size={17}
              fill={project.featured ? "currentColor" : "none"}
            />
          </button>

          <button
            type="button"
            title="Edit project"
            aria-label={`Edit ${project.title}`}
            disabled={saving}
            onClick={() => onEdit(project)}
            className="p-2 rounded-lg text-text-secondary hover:text-primary"
          >
            <Pencil size={16} />
          </button>

          <button
            type="button"
            title="Delete project"
            aria-label={`Delete ${project.title}`}
            disabled={saving}
            onClick={() => onDelete(project)}
            className="p-2 rounded-lg text-text-secondary hover:text-danger"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold break-words">
          {project.title}
        </h3>

        <p className="text-xs text-text-secondary mt-1">
          {getProjectCategoryLabel(project.category)}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge variant={projectStatusVariants[project.status]}>
          {getProjectStatusLabel(project.status)}
        </Badge>

        {project.featured && (
          <Badge variant="warning">Featured</Badge>
        )}
      </div>

      <p className="text-sm text-text-secondary break-words">
        {project.description || "No description added."}
      </p>

      <div className="flex flex-wrap gap-2">
        {(project.techStack || []).map((tech) => (
          <span
            key={tech}
            className="bg-primary-light text-primary px-2.5 py-1 rounded-md text-xs font-medium"
          >
            {tech}
          </span>
        ))}
      </div>

      <div className="space-y-2 mt-auto">
        <div className="flex justify-between text-sm">
          <span className="text-text-secondary">
            Project Progress
          </span>

          <span className="font-semibold">
            {progress}%
          </span>
        </div>

        <ProgressBar
          value={progress}
          variant={progress === 100 ? "success" : "primary"}
        />

        <p className="text-xs text-text-muted">
          {completed} of {milestones.length} milestones completed
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4 border-t border-border pt-4">
        {project.githubUrl && (
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-text-secondary hover:text-primary"
          >
            <Github size={16} />
            Repository
          </a>
        )}

        {project.liveUrl && (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-primary"
          >
            <ExternalLink size={15} />
            Live Demo
          </a>
        )}
      </div>

      <Button
        variant="outline"
        icon={ListChecks}
        onClick={() => onMilestones(project)}
        disabled={saving}
        className="w-full"
      >
        Manage Milestones
      </Button>

    </Card>
  );
}

export default ProjectCard;
