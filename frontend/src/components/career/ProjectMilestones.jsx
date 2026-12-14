
import { useState } from "react";
import { Plus, Trash2, ListChecks } from "lucide-react";

import Input from "../ui/Input";
import Button from "../ui/Button";
import ProgressBar from "../ui/ProgressBar";
import EmptyState from "../ui/EmptyState";

import {
  getProjectProgress,
} from "../../utils/projectUtils";

function ProjectMilestones({
  project,
  onAdd,
  onToggle,
  onDelete,
  saving = false,
}) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState(null);

  const milestones = project.milestones || [];

  const completed = milestones.filter(
    (milestone) => milestone.completed
  ).length;

  async function handleAction(operation) {
    setError("");

    try {
      await operation();
    } catch (error) {
      setError(error.message || "Operation failed");
    }
  }

  async function handleAdd(event) {
    event.preventDefault();

    await handleAction(async () => {
      await onAdd(project.id, title);
      setTitle("");
    });
  }

  return (
    <div className="space-y-5">

      <div className="bg-background rounded-xl p-4 space-y-3">
        <div className="flex justify-between text-sm">
          <span className="font-medium">
            Overall Progress
          </span>

          <span className="font-bold text-primary">
            {getProjectProgress(project)}%
          </span>
        </div>

        <ProgressBar
          value={getProjectProgress(project)}
        />

        <p className="text-xs text-text-secondary">
          {completed} of {milestones.length} milestones completed
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="flex items-end gap-2"
      >
        <div className="flex-1 min-w-0">
          <Input
            label="New Milestone"
            placeholder="e.g. Complete backend APIs"
            value={title}
            required
            maxLength={150}
            disabled={saving}
            onChange={(event) =>
              setTitle(event.target.value)
            }
          />
        </div>

        <Button
          type="submit"
          icon={Plus}
          disabled={saving || !title.trim()}
        >
          Add
        </Button>
      </form>

      {!milestones.length ? (
        <EmptyState
          icon={ListChecks}
          title="No milestones yet"
          description="Break your project into smaller development tasks."
        />
      ) : (
        <div className="space-y-2">

          {milestones.map((milestone) => (
            <div
              key={milestone.id}
              className="border border-border rounded-lg p-3"
            >
              <div className="flex items-center gap-3">

                <input
                  type="checkbox"
                  checked={milestone.completed}
                  disabled={saving}
                  aria-label={milestone.title}
                  onChange={() =>
                    handleAction(() =>
                      onToggle(project.id, milestone.id)
                    )
                  }
                  className="w-4 h-4 accent-primary"
                />

                <span className={`flex-1 text-sm break-words ${
                  milestone.completed
                    ? "line-through text-text-muted"
                    : "font-medium"
                }`}>
                  {milestone.title}
                </span>

                <button
                  type="button"
                  disabled={saving}
                  aria-label={`Delete ${milestone.title}`}
                  onClick={() =>
                    setDeleteId(milestone.id)
                  }
                  className="text-text-muted hover:text-danger"
                >
                  <Trash2 size={16} />
                </button>

              </div>

              {deleteId === milestone.id && (
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <span className="text-xs text-danger">
                    Delete this milestone?
                  </span>

                  <Button
                    size="sm"
                    variant="danger"
                    disabled={saving}
                    onClick={() =>
                      handleAction(async () => {
                        await onDelete(
                          project.id,
                          milestone.id
                        );
                        setDeleteId(null);
                      })
                    }
                  >
                    Delete
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={saving}
                    onClick={() => setDeleteId(null)}
                  >
                    Cancel
                  </Button>
                </div>
              )}

            </div>
          ))}

        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

    </div>
  );
}

export default ProjectMilestones;
