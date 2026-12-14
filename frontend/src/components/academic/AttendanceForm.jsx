
import { useState } from "react";

import {
  CircleCheck,
  CircleX,
  Save,
} from "lucide-react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

import {
  getLocalDate,
  isValidDate,
} from "../../utils/attendanceUtils";

function AttendanceForm({
  subjects = [],
  record,
  initialSubjectId,
  initialStatus = "present",
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [form, setForm] = useState({
    subjectId:
      record?.subjectId ??
      initialSubjectId ??
      subjects[0]?.id ??
      "",

    date: record?.date ?? getLocalDate(),

    session: record?.session ?? 1,

    status: record?.status ?? initialStatus,
  });

  const [error, setError] = useState("");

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

    if (!subjects.some(
      (subject) =>
        subject.id === Number(form.subjectId)
    )) {
      setError("Please select a subject");
      return;
    }

    if (
      !isValidDate(form.date) ||
      form.date > getLocalDate()
    ) {
      setError("Please select a valid date");
      return;
    }

    const session = Number(form.session);

    if (
      !Number.isInteger(session) ||
      session < 1 ||
      session > 10
    ) {
      setError("Session must be between 1 and 10");
      return;
    }

    try {
      setError("");

      await onSubmit({
        subjectId: Number(form.subjectId),
        date: form.date,
        session,
        status: form.status,
      });
    } catch (err) {
      setError(
        err.message || "Failed to save attendance"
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
            updateField(
              "subjectId",
              event.target.value
            )
          }
        />

        <Input
          label="Attendance Date"
          type="date"
          value={form.date}
          max={getLocalDate()}
          required
          onChange={(event) =>
            updateField("date", event.target.value)
          }
        />

        <Input
          label="Class Session"
          type="number"
          min="1"
          max="10"
          required
          value={form.session}
          onChange={(event) =>
            updateField(
              "session",
              event.target.value
            )
          }
        />

        <p className="text-xs text-text-secondary">
          Use session 2 or higher when the same
          subject has multiple classes on one day.
        </p>

        <div>

          <p className="text-sm font-medium mb-3">
            Attendance Status
          </p>

          <div className="grid grid-cols-2 gap-3">

            {[
              {
                value: "present",
                label: "Present",
                icon: CircleCheck,
                active:
                  "border-success bg-success-light text-success",
              },
              {
                value: "absent",
                label: "Absent",
                icon: CircleX,
                active:
                  "border-danger bg-danger-light text-danger",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={
                    form.status === item.value
                  }
                  onClick={() =>
                    updateField("status", item.value)
                  }
                  className={`flex flex-col
                    items-center gap-2 p-4
                    border rounded-xl
                    ${
                      form.status === item.value
                        ? item.active
                        : "border-border text-text-secondary"
                    }`}
                >
                  <Icon size={26} />

                  <span className="text-sm font-medium">
                    {item.label}
                  </span>

                </button>
              );
            })}

          </div>

        </div>

      </fieldset>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3
        border-t border-border pt-5">

        <Button
          variant="outline"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          icon={Save}
          disabled={saving || subjects.length === 0}
        >
          {saving
            ? "Saving..."
            : record
            ? "Save Changes"
            : "Save Attendance"}
        </Button>

      </div>

    </form>
  );
}

export default AttendanceForm;
