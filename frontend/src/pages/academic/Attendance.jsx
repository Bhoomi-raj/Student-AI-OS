
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  Plus,
  CalendarCheck,
} from "lucide-react";

import useAcademic from "../../hooks/useAcademic";

import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";

import AttendanceStats from "../../components/academic/AttendanceStats";
import AttendanceAlert from "../../components/academic/AttendanceAlert";
import AttendanceSubjectCard from "../../components/academic/AttendanceSubjectCard";
import AttendanceChart from "../../components/academic/AttendanceChart";
import AttendanceForm from "../../components/academic/AttendanceForm";
import AttendanceHistory from "../../components/academic/AttendanceHistory";
import AttendanceCalculator from "../../components/academic/AttendanceCalculator";

function Attendance() {
  const {
    data,
    saving,
    addAttendance,
    editAttendance,
    removeAttendance,
  } = useAcademic();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const [editingRecord, setEditingRecord] =
    useState(null);

  const [deletingRecord, setDeletingRecord] =
    useState(null);

  const [initialSubjectId, setInitialSubjectId] =
    useState(null);

  const [initialStatus, setInitialStatus] =
    useState("present");

  const [deleteError, setDeleteError] =
    useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  const {
    subjects,
    attendanceRecords = [],
    attendanceTarget,
  } = data;

  const isAdding =
    searchParams.get("action") === "mark-attendance";

  const formOpen =
    isAdding || Boolean(editingRecord);

  function openMarkAttendance(
    subjectId = null,
    status = "present"
  ) {
    setEditingRecord(null);
    setInitialSubjectId(subjectId);
    setInitialStatus(status);
    setSuccessMessage("");

    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);

      params.set("action", "mark-attendance");

      return params;
    });
  }

  function closeForm() {
    setEditingRecord(null);
    setInitialSubjectId(null);
    setInitialStatus("present");

    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);

      params.delete("action");

      return params;
    }, { replace: true });
  }

  function openEdit(record) {
    setSuccessMessage("");
    setEditingRecord(record);
  }

  function openDelete(record) {
    setDeleteError("");
    setSuccessMessage("");
    setDeletingRecord(record);
  }

  async function handleSave(payload) {
    if (editingRecord) {
      await editAttendance(
        editingRecord.id,
        payload
      );

      setSuccessMessage(
        "Attendance updated successfully"
      );
    } else {
      await addAttendance(payload);

      setSuccessMessage(
        "Attendance recorded successfully"
      );
    }

    closeForm();
  }

  async function handleDelete() {
    if (!deletingRecord || saving) return;

    try {
      setDeleteError("");

      await removeAttendance(deletingRecord.id);

      setDeletingRecord(null);

      setSuccessMessage(
        "Attendance record deleted successfully"
      );
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  return (
    <div className="space-y-6 min-w-0">

      {/* Header */}

      <div className="flex flex-wrap items-center
        justify-between gap-4">

        <div>

          <h2 className="text-xl font-bold">
            Attendance Tracker
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Monitor attendance and stay above your target.
          </p>

        </div>

        <Button
          icon={Plus}
          disabled={saving || subjects.length === 0}
          onClick={() => openMarkAttendance()}
        >
          Mark Attendance
        </Button>

      </div>

      {/* Success Message */}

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

      {/* Statistics */}

      <AttendanceStats
        subjects={subjects}
        attendanceTarget={attendanceTarget}
      />

      {/* Attendance Warnings */}

      <AttendanceAlert
        subjects={subjects}
        attendanceTarget={attendanceTarget}
      />

      {/* Subject Attendance */}

      <div>

        <h3 className="text-lg font-semibold mb-4">
          Subject-wise Attendance
        </h3>

        {subjects.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title="No subjects available"
            description="Add subjects before recording attendance."
          />
        ) : (
          <div className="grid grid-cols-1
            md:grid-cols-2 2xl:grid-cols-3 gap-4">

            {subjects.map((subject) => (
              <AttendanceSubjectCard
                key={subject.id}
                subject={subject}
                attendanceTarget={attendanceTarget}
                onMarkAttendance={openMarkAttendance}
                saving={saving}
              />
            ))}

          </div>
        )}

      </div>

      {/* Analytics and Calculator */}

      {subjects.length > 0 && (
        <div className="grid grid-cols-1
          xl:grid-cols-2 gap-6">

          <AttendanceChart
            subjects={subjects}
            attendanceTarget={attendanceTarget}
          />

          <AttendanceCalculator
            key={data.semester.id}
            subjects={subjects}
            attendanceTarget={attendanceTarget}
          />

        </div>
      )}

      {/* Attendance History */}

      <AttendanceHistory
        records={attendanceRecords}
        subjects={subjects}
        onEdit={openEdit}
        onDelete={openDelete}
        saving={saving}
      />

      {/* Attendance Form */}

      <Modal
        open={formOpen}
        onClose={closeForm}
        busy={saving}
        title={
          editingRecord
            ? "Edit Attendance"
            : "Mark Attendance"
        }
        description="Record your class attendance."
      >

        {formOpen && (
          <AttendanceForm
            key={editingRecord?.id ?? "new"}
            subjects={subjects}
            record={editingRecord}
            initialSubjectId={initialSubjectId}
            initialStatus={initialStatus}
            onSubmit={handleSave}
            onCancel={closeForm}
            saving={saving}
          />
        )}

      </Modal>

      {/* Delete Confirmation */}

      <ConfirmDialog
        open={Boolean(deletingRecord)}
        onClose={() => setDeletingRecord(null)}
        onConfirm={handleDelete}
        loading={saving}
        error={deleteError}
        title="Delete Attendance Record"
        message="Are you sure you want to delete this attendance record? Your attendance statistics will be recalculated."
      />

    </div>
  );
}

export default Attendance;
