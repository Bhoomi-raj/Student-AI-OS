
import { useState } from "react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

import {
  initialProblemForm,
  dsaPlatforms,
  dsaDifficulties,
  dsaStatuses,
  dsaTopics,
} from "../../constants/dsaOptions";

import {
  getLocalDate,
} from "../../utils/attendanceUtils";

function DSAProblemForm({
  problem,
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [form, setForm] = useState({
    ...initialProblemForm,
    date: getLocalDate(),
    ...(problem || {}),
  });

  const [error, setError] = useState("");

  function updateField(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    try {
      await onSubmit(form);
    } catch (error) {
      setError(error.message || "Unable to save problem");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">

      <Input
        label="Problem Title"
        value={form.title}
        placeholder="e.g. Two Sum"
        maxLength={200}
        required
        disabled={saving}
        onChange={(event) =>
          updateField("title", event.target.value)
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        <Select
          label="Platform"
          options={dsaPlatforms}
          value={form.platform}
          disabled={saving}
          onChange={(event) =>
            updateField("platform", event.target.value)
          }
        />

        <Select
          label="Difficulty"
          options={dsaDifficulties}
          value={form.difficulty}
          disabled={saving}
          onChange={(event) =>
            updateField("difficulty", event.target.value)
          }
        />

        <Select
          label="Topic"
          options={dsaTopics.map((topic) => ({
            label: topic,
            value: topic,
          }))}
          value={form.topic}
          disabled={saving}
          onChange={(event) =>
            updateField("topic", event.target.value)
          }
        />

        <Select
          label="Status"
          options={dsaStatuses}
          value={form.status}
          disabled={saving}
          onChange={(event) =>
            updateField("status", event.target.value)
          }
        />

      </div>

      <Input
        label="Problem URL"
        type="url"
        placeholder="https://leetcode.com/problems/..."
        value={form.url}
        disabled={saving}
        onChange={(event) =>
          updateField("url", event.target.value)
        }
      />

      <Input
        label="Practice Date"
        type="date"
        value={form.date}
        max={getLocalDate()}
        required
        disabled={saving}
        onChange={(event) =>
          updateField("date", event.target.value)
        }
      />

      <div>

        <label
          htmlFor="problem-notes"
          className="block text-sm font-medium mb-2"
        >
          Solution Notes
        </label>

        <textarea
          id="problem-notes"
          rows={4}
          value={form.notes}
          disabled={saving}
          placeholder="Approach, time complexity, mistakes..."
          onChange={(event) =>
            updateField("notes", event.target.value)
          }
          className="w-full border border-border rounded-lg p-3 text-sm outline-none focus:border-primary"
        />

      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.bookmarked}
          disabled={saving}
          onChange={(event) =>
            updateField("bookmarked", event.target.checked)
          }
          className="accent-primary"
        />
        Bookmark this problem
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.needsRevision}
          disabled={saving}
          onChange={(event) =>
            updateField("needsRevision", event.target.checked)
          }
          className="accent-primary"
        />
        Mark for revision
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
            : problem
            ? "Update Problem"
            : "Log Problem"}
        </Button>

      </div>

    </form>
  );
}

export default DSAProblemForm;
