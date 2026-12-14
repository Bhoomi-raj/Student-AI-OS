
import { useState } from "react";
import { Save } from "lucide-react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

import {
  getLocalDate,
  isValidDate,
} from "../../utils/attendanceUtils";

const examTypes = [
  { label: "Quiz", value: "Quiz" },
  { label: "Internal", value: "Internal" },
  { label: "Mid Semester", value: "Mid Semester" },
  { label: "End Semester", value: "End Semester" },
  { label: "Practical", value: "Practical" },
  { label: "Other", value: "Other" },
];

function ExamForm({
  subjects = [],
  exams = [],
  exam,
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [form, setForm] = useState(() => ({
    subjectId: subjects[0]?.id ?? "",
    name: "",
    type: "Mid Semester",
    date: getLocalDate(),
    startTime: "09:00",
    endTime: "12:00",
    room: "",
    totalMarks: 100,
    passingMarks: "",
    syllabus: "",
    ...exam,
    passingMarks: exam?.passingMarks ?? "",
  }));

  const [error, setError] = useState("");

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  }

  const conflict = exams.some((item) =>
    item.id !== exam?.id &&
    item.date === form.date &&
    item.startTime &&
    item.endTime &&
    form.startTime &&
    form.endTime &&
    form.startTime < item.endTime &&
    form.endTime > item.startTime
  );

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    try {
      if (!form.name.trim()) {
        throw new Error("Exam name is required");
      }

      if (
        !subjects.some(
          (subject) =>
            subject.id === Number(form.subjectId)
        )
      ) {
        throw new Error("Select a valid subject");
      }

      if (!isValidDate(form.date)) {
        throw new Error("Select a valid exam date");
      }

      if (
        Boolean(form.startTime) !==
        Boolean(form.endTime)
      ) {
        throw new Error(
          "Enter both start and end times"
        );
      }

      if (
        form.startTime &&
        form.endTime &&
        form.endTime <= form.startTime
      ) {
        throw new Error(
          "End time must be after start time"
        );
      }

      if (conflict) {
        throw new Error(
          "Another examination overlaps with this time"
        );
      }

      const totalMarks = Number(form.totalMarks);

      const passingMarks =
        form.passingMarks === ""
          ? null
          : Number(form.passingMarks);

      if (
        !Number.isFinite(totalMarks) ||
        totalMarks <= 0 ||
        totalMarks > 9999.99
      ) {
        throw new Error("Enter valid total marks");
      }

      if (
        passingMarks !== null &&
        (
          !Number.isFinite(passingMarks) ||
          passingMarks < 0 ||
          passingMarks > totalMarks
        )
      ) {
        throw new Error("Enter valid passing marks");
      }

      await onSubmit({
        subjectId: Number(form.subjectId),
        name: form.name.trim(),
        type: form.type,
        date: form.date,
        startTime: form.startTime || null,
        endTime: form.endTime || null,
        room: form.room?.trim() || "",
        totalMarks,
        passingMarks,
        syllabus: form.syllabus?.trim() || "",
      });
    } catch (error) {
      setError(error.message || "Unable to save exam");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      <fieldset disabled={saving} className="space-y-4">

        <Input
          label="Exam Name"
          required
          maxLength={255}
          placeholder="DBMS Mid Semester Examination"
          value={form.name}
          onChange={(event) =>
            updateField("name", event.target.value)
          }
        />

        <Select
          label="Subject"
          value={form.subjectId}
          disabled={Boolean(exam)}
          options={subjects.map((subject) => ({
            label: subject.name,
            value: subject.id,
          }))}
          onChange={(event) =>
            updateField("subjectId", event.target.value)
          }
        />

        <Select
          label="Exam Type"
          options={examTypes}
          value={form.type}
          onChange={(event) =>
            updateField("type", event.target.value)
          }
        />

        <Input
          label="Exam Date"
          type="date"
          required
          value={form.date}
          onChange={(event) =>
            updateField("date", event.target.value)
          }
        />

        <div className="grid grid-cols-2 gap-3">

          <Input
            label="Start Time"
            type="time"
            value={form.startTime || ""}
            onChange={(event) =>
              updateField("startTime", event.target.value)
            }
          />

          <Input
            label="End Time"
            type="time"
            value={form.endTime || ""}
            onChange={(event) =>
              updateField("endTime", event.target.value)
            }
          />

        </div>

        <Input
          label="Room Number"
          maxLength={50}
          placeholder="Room 204"
          value={form.room || ""}
          onChange={(event) =>
            updateField("room", event.target.value)
          }
        />

        <div className="grid grid-cols-2 gap-3">

          <Input
            label="Total Marks"
            type="number"
            min="0.01"
            max="9999.99"
            step="0.01"
            required
            value={form.totalMarks}
            onChange={(event) =>
              updateField("totalMarks", event.target.value)
            }
          />

          <Input
            label="Passing Marks"
            type="number"
            min="0"
            max={form.totalMarks}
            step="0.01"
            value={form.passingMarks}
            onChange={(event) =>
              updateField("passingMarks", event.target.value)
            }
          />

        </div>

        <div>
          <label
            htmlFor="exam-syllabus"
            className="block text-sm font-medium mb-2"
          >
            Syllabus
          </label>

          <textarea
            id="exam-syllabus"
            rows={4}
            value={form.syllabus || ""}
            placeholder="Enter units and important topics..."
            onChange={(event) =>
              updateField("syllabus", event.target.value)
            }
            className="w-full border border-border rounded-lg p-3 text-sm bg-surface"
          />
        </div>

      </fieldset>

      {conflict && (
        <p role="alert" className="text-sm text-danger">
          Another examination overlaps with this time.
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3 border-t border-border pt-4">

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
            conflict ||
            subjects.length === 0
          }
        >
          {saving
            ? "Saving..."
            : exam
              ? "Save Changes"
              : "Add Exam"}
        </Button>

      </div>
    </form>
  );
}

export default ExamForm;
