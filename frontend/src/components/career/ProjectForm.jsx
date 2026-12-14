
import { useState } from "react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

import {
  initialProjectForm,
  projectCategories,
  projectStatuses,
} from "../../constants/projectOptions";

function ProjectForm({
  project,
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [form, setForm] = useState({
    ...initialProjectForm,
    ...(project || {}),
  });

  const [techStack, setTechStack] = useState(
    (project?.techStack || []).join(", ")
  );

  const [error, setError] = useState("");

  function update(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    try {
      await onSubmit({
        ...form,
        techStack: techStack
          .split(",")
          .map((tech) => tech.trim())
          .filter(Boolean),
      });
    } catch (error) {
      setError(error.message || "Unable to save project");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <Input
        label="Project Title"
        value={form.title}
        placeholder="e.g. Student AI OS"
        required
        maxLength={150}
        disabled={saving}
        onChange={(event) =>
          update("title", event.target.value)
        }
      />

      <div>
        <label
          htmlFor="project-description"
          className="block text-sm font-medium mb-2"
        >
          Description
        </label>

        <textarea
          id="project-description"
          rows={4}
          value={form.description}
          disabled={saving}
          placeholder="Describe the problem, solution and features..."
          onChange={(event) =>
            update("description", event.target.value)
          }
          className="w-full border border-border rounded-lg p-3 text-sm outline-none focus:border-primary"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Category"
          options={projectCategories}
          value={form.category}
          disabled={saving}
          onChange={(event) =>
            update("category", event.target.value)
          }
        />

        <Select
          label="Status"
          options={projectStatuses}
          value={form.status}
          disabled={saving}
          onChange={(event) =>
            update("status", event.target.value)
          }
        />
      </div>

      <Input
        label="Technology Stack"
        placeholder="React, FastAPI, PostgreSQL"
        value={techStack}
        disabled={saving}
        onChange={(event) =>
          setTechStack(event.target.value)
        }
      />

      <p className="text-xs text-text-muted">
        Separate technologies using commas.
      </p>

      <Input
        label="GitHub Repository"
        type="url"
        value={form.githubUrl}
        disabled={saving}
        placeholder="https://github.com/username/project"
        onChange={(event) =>
          update("githubUrl", event.target.value)
        }
      />

      <Input
        label="Live Demo URL"
        type="url"
        value={form.liveUrl}
        disabled={saving}
        placeholder="https://your-project.com"
        onChange={(event) =>
          update("liveUrl", event.target.value)
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Start Date"
          type="date"
          value={form.startDate}
          disabled={saving}
          onChange={(event) =>
            update("startDate", event.target.value)
          }
        />

        <Input
          label="End Date"
          type="date"
          value={form.endDate}
          min={form.startDate || undefined}
          disabled={saving}
          onChange={(event) =>
            update("endDate", event.target.value)
          }
        />
      </div>

      {!form.milestones.length &&
        form.status !== "completed" && (
        <div>
          <div className="flex justify-between text-sm mb-2">
            <label htmlFor="project-progress">
              Manual Progress
            </label>

            <span className="font-semibold text-primary">
              {form.progress}%
            </span>
          </div>

          <input
            id="project-progress"
            type="range"
            min={0}
            max={100}
            value={form.progress}
            disabled={saving}
            onChange={(event) =>
              update("progress", Number(event.target.value))
            }
            className="w-full accent-primary"
          />
        </div>
      )}

      {form.milestones.length > 0 && (
        <p className="text-xs text-text-secondary">
          Progress is calculated automatically from milestones.
        </p>
      )}

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.featured}
          disabled={saving}
          onChange={(event) =>
            update("featured", event.target.checked)
          }
          className="accent-primary"
        />
        Feature this project in my portfolio
      </label>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </Button>

        <Button type="submit" disabled={saving}>
          {saving
            ? "Saving..."
            : project
            ? "Update Project"
            : "Create Project"}
        </Button>
      </div>
    </form>
  );
}

export default ProjectForm;
