
import { useState } from "react";
import { Save, TriangleAlert } from "lucide-react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

import {
  weekDays,
  classTypes,
  initialTimetableForm,
} from "../../constants/timetableOptions";

import {
  isValidTime,
  timeToMinutes,
  hasTimeConflict,
} from "../../utils/timetableUtils";

function TimetableForm({
  subjects = [],
  entries = [],
  entry,
  initialDay = "monday",
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [form, setForm] = useState(
    entry
      ? {
          subjectId: entry.subjectId,
          day: entry.day,
          startTime: entry.startTime,
          endTime: entry.endTime,
          room: entry.room,
          type: entry.type,
        }
      : {
          ...initialTimetableForm,
          subjectId: subjects[0]?.id ?? "",
          day: initialDay,
        }
  );

  const [error, setError] = useState("");

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  }

  const validTime =
    isValidTime(form.startTime) &&
    isValidTime(form.endTime) &&
    timeToMinutes(form.endTime) >
      timeToMinutes(form.startTime);

  const conflict = validTime
    ? entries.find(
        (item) =>
          item.id !== entry?.id &&
          hasTimeConflict(item, form)
      )
    : null;

  const conflictingSubject = subjects.find(
    (item) => item.id === conflict?.subjectId
  );

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    if (!subjects.some(
      (item) => item.id === Number(form.subjectId)
    )) {
      setError("Select a valid subject");
      return;
    }

    if (!validTime) {
      setError("End time must be after start time");
      return;
    }

    if (!form.room.trim()) {
      setError("Room is required");
      return;
    }

    if (conflict) {
      setError("Resolve the time conflict first");
      return;
    }

    try {
      setError("");

      await onSubmit({
        ...form,
        subjectId: Number(form.subjectId),
        room: form.room.trim(),
      });
    } catch (err) {
      setError(
        err.message || "Unable to save class"
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
    >

      <fieldset
        disabled={saving}
        className="space-y-5 disabled:opacity-70"
      >

        <Select
          label="Subject"
          value={form.subjectId}
          options={subjects.map((subject) => ({
            label: `${subject.name} (${subject.code})`,
            value: subject.id,
          }))}
          onChange={(event) =>
            updateField("subjectId", event.target.value)
          }
        />

        <Select
          label="Day"
          options={weekDays}
          value={form.day}
          onChange={(event) =>
            updateField("day", event.target.value)
          }
        />

        <div className="grid grid-cols-2 gap-4">

          <Input
            label="Start Time"
            type="time"
            value={form.startTime}
            required
            onChange={(event) =>
              updateField("startTime", event.target.value)
            }
          />

          <Input
            label="End Time"
            type="time"
            value={form.endTime}
            required
            onChange={(event) =>
              updateField("endTime", event.target.value)
            }
          />

        </div>

        <Input
          label="Room / Lab"
          placeholder="e.g. Room 204"
          value={form.room}
          required
          onChange={(event) =>
            updateField("room", event.target.value)
          }
        />

        <Select
          label="Class Type"
          options={classTypes}
          value={form.type}
          onChange={(event) =>
            updateField("type", event.target.value)
          }
        />

      </fieldset>

      {conflict && (
        <div
          role="alert"
          className="flex items-start gap-3
            bg-danger-light text-danger
            rounded-lg p-3 text-sm"
        >

          <TriangleAlert
            size={20}
            className="shrink-0"
          />

          <div>

            <p className="font-semibold">
              Time Conflict Detected
            </p>

            <p className="mt-1">
              {conflictingSubject?.name || "Another class"}
              {" is scheduled from "}
              {conflict.startTime}
              {" to "}
              {conflict.endTime}.
            </p>

          </div>

        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3
        border-t border-border pt-5">

        <Button
          variant="outline"
          disabled={saving}
          onClick={onCancel}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          icon={Save}
          disabled={
            saving ||
            Boolean(conflict) ||
            !validTime ||
            subjects.length === 0
          }
        >
          {saving
            ? "Saving..."
            : entry
            ? "Save Changes"
            : "Add Class"}
        </Button>

      </div>

    </form>
  );
}

export default TimetableForm;
