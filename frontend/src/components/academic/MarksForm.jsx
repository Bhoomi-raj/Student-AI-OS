
import { useState } from "react";
import { Save } from "lucide-react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

import {
  calculatePercentage,
  calculateGrade,
} from "../../utils/marksUtils";

function MarksForm({
  exams = [],
  subjects = [],
  marks = [],
  mark,
  onSubmit,
  onCancel,
  saving = false,
}) {
  const availableExams = exams.filter(
    (exam) =>
      exam.status === "completed" &&
      !marks.some(
        (item) =>
          item.examId === exam.id &&
          item.id !== mark?.id
      )
  );

  const [form, setForm] = useState({
    examId: mark?.examId ?? availableExams[0]?.id ?? "",
    obtainedMarks: mark?.obtainedMarks ?? "",
    remarks: mark?.remarks ?? "",
  });

  const [error, setError] = useState("");

  const selectedExam = availableExams.find(
    (exam) => exam.id === Number(form.examId)
  );

  const totalMarks = selectedExam?.totalMarks ?? 0;

  const percentage =
    form.obtainedMarks === ""
      ? null
      : calculatePercentage(
          Number(form.obtainedMarks),
          totalMarks
        );

  const grade = calculateGrade(percentage);

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    if (!selectedExam) {
      setError("Please select a completed examination");
      return;
    }

    const obtainedMarks = Number(form.obtainedMarks);

    if (
      form.obtainedMarks === "" ||
      !Number.isFinite(obtainedMarks) ||
      obtainedMarks < 0 ||
      obtainedMarks > totalMarks
    ) {
      setError(`Marks must be between 0 and ${totalMarks}`);
      return;
    }

    try {
      await onSubmit({
        examId: Number(form.examId),
        obtainedMarks,
        remarks: form.remarks,
      });
    } catch (error) {
      setError(error.message || "Unable to save marks");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
    >

      <fieldset disabled={saving} className="space-y-4">

        <Select
          label="Examination"
          value={form.examId}
          options={availableExams.map((exam) => {
            const subject = subjects.find(
              (item) => item.id === exam.subjectId
            );

            return {
              label: `${subject?.name || "Subject"} - ${exam.type}`,
              value: exam.id,
            };
          })}
          onChange={(event) => {
            setForm((previous) => ({
              ...previous,
              examId: event.target.value,
              obtainedMarks: "",
            }));

            setError("");
          }}
        />

        {availableExams.length === 0 && (
          <p className="text-sm text-warning">
            Complete an examination before adding marks.
            Each examination can have one marks record.
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">

          <Input
            label="Obtained Marks"
            type="number"
            min="0"
            max={totalMarks}
            step="any"
            required
            value={form.obtainedMarks}
            onChange={(event) =>
              updateField(
                "obtainedMarks",
                event.target.value
              )
            }
          />

          <Input
            label="Maximum Marks"
            type="number"
            value={totalMarks}
            readOnly
          />

        </div>

        {grade.point !== null && (

          <div className="grid grid-cols-3 gap-2 bg-primary-light rounded-xl p-4 text-center">

            <div>
              <p className="text-xs text-text-secondary">
                Percentage
              </p>
              <p className="text-xl font-bold text-primary">
                {percentage.toFixed(1)}%
              </p>
            </div>

            <div>
              <p className="text-xs text-text-secondary">
                Grade
              </p>
              <p className="text-xl font-bold text-primary">
                {grade.grade}
              </p>
            </div>

            <div>
              <p className="text-xs text-text-secondary">
                Grade Point
              </p>
              <p className="text-xl font-bold text-primary">
                {grade.point}
              </p>
            </div>

          </div>

        )}

        <div>

          <label
            htmlFor="marks-remarks"
            className="block text-sm font-medium mb-2"
          >
            Remarks
          </label>

          <textarea
            id="marks-remarks"
            rows={3}
            value={form.remarks}
            placeholder="Optional remarks..."
            onChange={(event) =>
              updateField("remarks", event.target.value)
            }
            className="w-full border border-border rounded-lg p-3 text-sm"
          />

        </div>

      </fieldset>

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
          disabled={saving || availableExams.length === 0}
        >
          {saving
            ? "Saving..."
            : mark
            ? "Save Changes"
            : "Add Marks"}
        </Button>

      </div>

    </form>
  );
}

export default MarksForm;
