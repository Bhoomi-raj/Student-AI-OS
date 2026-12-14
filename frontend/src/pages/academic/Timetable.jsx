
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  Plus,
  CircleCheck,
  CircleX,
} from "lucide-react";

import useAcademic from "../../hooks/useAcademic";

import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

import TimetableStats from "../../components/academic/TimetableStats";
import TimetableForm from "../../components/academic/TimetableForm";
import WeeklyTimetable from "../../components/academic/WeeklyTimetable";
import DailySchedule from "../../components/academic/DailySchedule";

import {
  getTodayDay,
  getClassStatus,
  getAttendanceSession,
} from "../../utils/timetableUtils";

import {
  getLocalDate,
} from "../../utils/attendanceUtils";

function Timetable() {
  const {
    data,
    saving,
    addTimetableEntry,
    editTimetableEntry,
    removeTimetableEntry,
    addAttendance,
  } = useAcademic();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const [editingEntry, setEditingEntry] =
    useState(null);

  const [deletingEntry, setDeletingEntry] =
    useState(null);

  const [attendanceEntry, setAttendanceEntry] =
    useState(null);

  const [initialDay, setInitialDay] =
    useState(getTodayDay);

  const [deleteError, setDeleteError] =
    useState("");

  const [attendanceError, setAttendanceError] =
    useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  const {
    subjects,
    timetable = [],
    attendanceRecords = [],
  } = data;

  const isAdding =
    searchParams.get("action") === "add-class";

  const formOpen =
    isAdding || Boolean(editingEntry);

  // OPEN ADD FORM

  function openAdd(day = getTodayDay()) {
    setEditingEntry(null);
    setInitialDay(day);
    setSuccessMessage("");

    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);

      params.set("action", "add-class");

      return params;
    });
  }

  // CLOSE FORM

  function closeForm() {
    setEditingEntry(null);

    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);

      params.delete("action");

      return params;
    }, { replace: true });
  }

  // EDIT CLASS

  function openEdit(entry) {
    setEditingEntry(entry);
    setSuccessMessage("");
  }

  // DELETE CLASS

  function openDelete(entry) {
    setDeletingEntry(entry);
    setDeleteError("");
    setSuccessMessage("");
  }

  // SAVE CLASS

  async function handleSave(payload) {
    if (editingEntry) {
      await editTimetableEntry(
        editingEntry.id,
        payload
      );

      setSuccessMessage(
        "Class updated successfully"
      );
    } else {
      await addTimetableEntry(payload);

      setSuccessMessage(
        "Class added successfully"
      );
    }

    closeForm();
  }

  // CONFIRM DELETE

  async function handleDelete() {
    if (!deletingEntry || saving) return;

    try {
      setDeleteError("");

      await removeTimetableEntry(deletingEntry.id);

      setDeletingEntry(null);

      setSuccessMessage(
        "Class removed successfully"
      );
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  // OPEN ATTENDANCE MODAL

  function openAttendance(entry) {
    setAttendanceEntry(entry);
    setAttendanceError("");
    setSuccessMessage("");
  }

  // RECORD ATTENDANCE

  async function handleAttendance(status) {
    if (!attendanceEntry || saving) return;

    try {
      setAttendanceError("");

      const now = new Date();

      if (
        attendanceEntry.day !== getTodayDay(now) ||
        !["ongoing", "completed"].includes(
          getClassStatus(attendanceEntry, now)
        )
      ) {
        throw new Error(
          "Attendance is only available for today's started classes"
        );
      }

      const session = getAttendanceSession(
        attendanceEntry,
        timetable
      );

      if (session < 1) {
        throw new Error("Invalid class session");
      }

      await addAttendance({
        subjectId: attendanceEntry.subjectId,
        date: getLocalDate(now),
        session,
        status,
      });

      setAttendanceEntry(null);

      setSuccessMessage(
        `Attendance marked as ${status}`
      );

    } catch (error) {
      setAttendanceError(error.message);
    }
  }

  const attendanceSubject = subjects.find(
    (subject) =>
      subject.id === attendanceEntry?.subjectId
  );

  return (
    <div className="space-y-6 min-w-0">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center
        justify-between gap-4">

        <div>

          <h2 className="text-xl font-bold">
            Weekly Timetable
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Organize and manage your class schedule.
          </p>

        </div>

        <Button
          icon={Plus}
          disabled={saving || subjects.length === 0}
          onClick={() => openAdd()}
        >
          Add Class
        </Button>

      </div>

      {/* SUCCESS MESSAGE */}

      {successMessage && (
        <div
          role="status"
          className="flex justify-between gap-3
            bg-success-light text-emerald-800
            rounded-lg p-3 text-sm"
        >

          {successMessage}

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
          >
            Dismiss
          </button>

        </div>
      )}

      {/* STATISTICS */}

      <TimetableStats entries={timetable} />

      {/* WEEKLY TIMETABLE */}

      <WeeklyTimetable
        entries={timetable}
        subjects={subjects}
        onAdd={openAdd}
        onEdit={openEdit}
        onDelete={openDelete}
        saving={saving}
      />

      {/* DAILY SCHEDULE */}

      <DailySchedule
        entries={timetable}
        subjects={subjects}
        attendanceRecords={attendanceRecords}
        onEdit={openEdit}
        onDelete={openDelete}
        onMarkAttendance={openAttendance}
        saving={saving}
      />

      {/* CREATE / EDIT MODAL */}

      <Modal
        open={formOpen}
        onClose={closeForm}
        busy={saving}
        title={
          editingEntry
            ? "Edit Scheduled Class"
            : "Add New Class"
        }
        description="Manage your weekly class schedule."
      >

        {formOpen && (
          <TimetableForm
            key={editingEntry?.id ?? "new"}
            subjects={subjects}
            entries={timetable}
            entry={editingEntry}
            initialDay={initialDay}
            onSubmit={handleSave}
            onCancel={closeForm}
            saving={saving}
          />
        )}

      </Modal>

      {/* DELETE CONFIRMATION */}

      <ConfirmDialog
        open={Boolean(deletingEntry)}
        onClose={() => setDeletingEntry(null)}
        onConfirm={handleDelete}
        loading={saving}
        error={deleteError}
        title="Delete Scheduled Class"
        message="Remove this class from your weekly timetable? Existing attendance records will not be deleted."
      />

      {/* ATTENDANCE MODAL */}

      <Modal
        open={Boolean(attendanceEntry)}
        onClose={() => setAttendanceEntry(null)}
        busy={saving}
        title="Mark Attendance"
        description={
          attendanceSubject?.name ||
          "Record your class attendance"
        }
      >

        <div className="grid grid-cols-2 gap-4">

          <Button
            variant="outline"
            icon={CircleCheck}
            className="text-success"
            disabled={saving}
            onClick={() => handleAttendance("present")}
          >
            Present
          </Button>

          <Button
            variant="outline"
            icon={CircleX}
            className="text-danger"
            disabled={saving}
            onClick={() => handleAttendance("absent")}
          >
            Absent
          </Button>

        </div>

        {attendanceError && (
          <p
            role="alert"
            className="text-sm text-danger mt-4"
          >
            {attendanceError}
          </p>
        )}

      </Modal>

    </div>
  );
}

export default Timetable;
