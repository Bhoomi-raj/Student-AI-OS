
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  Plus,
  Bell,
  BellRing,
  CircleCheck,
} from "lucide-react";

import useProductivity from "../../hooks/useProductivity";

import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import EmptyState from "../../components/ui/EmptyState";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

import ReminderStats from "../../components/productivity/ReminderStats";
import ReminderCard from "../../components/productivity/ReminderCard";
import ReminderForm from "../../components/productivity/ReminderForm";
import ReminderFilters from "../../components/productivity/ReminderFilters";

import {
  getReminderStatistics,
  filterReminders,
  sortReminders,
} from "../../utils/reminderUtils";

const initialFilters = {
  search: "",
  category: "all",
  priority: "all",
  status: "all",
};

function Reminders() {
  const {
    data,
    saving,
    addReminder,
    editReminder,
    removeReminder,
    changeReminderStatus,
    postponeReminder,
  } = useProductivity();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const [filters, setFilters] =
    useState(initialFilters);

  const [editing, setEditing] =
    useState(null);

  const [deleting, setDeleting] =
    useState(null);

  const [error, setError] =
    useState("");

  const [deleteError, setDeleteError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [now, setNow] =
    useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(
      () => setNow(new Date()),
      10000
    );

    return () => clearInterval(interval);
  }, []);

  const reminders = data.reminders ?? [];

  const statistics = getReminderStatistics(
    reminders,
    now
  );

  const visibleReminders = sortReminders(
    filterReminders(reminders, filters, now)
  );

  const isAdding =
    searchParams.get("action") === "add-reminder";

  const formOpen = isAdding || Boolean(editing);

  function openAdd() {
    setEditing(null);
    setError("");
    setSuccess("");

    const params = new URLSearchParams(searchParams);

    params.set("action", "add-reminder");

    setSearchParams(params);
  }

  function closeForm() {
    setEditing(null);

    const params = new URLSearchParams(searchParams);

    params.delete("action");

    setSearchParams(params, { replace: true });
  }

  function openEdit(reminder) {
    setError("");
    setSuccess("");
    setEditing(reminder);

    const params = new URLSearchParams(searchParams);

    params.delete("action");

    setSearchParams(params, { replace: true });
  }

  async function handleSave(payload) {
    if (editing) {
      await editReminder(editing.id, payload);
      setSuccess("Reminder updated successfully");
    } else {
      await addReminder(payload);
      setSuccess("Reminder created successfully");
    }

    setNow(new Date());
    closeForm();
  }

  async function handleStatusChange(id, status) {
    setError("");
    setSuccess("");

    try {
      await changeReminderStatus(id, status);

      setSuccess(
        status === "completed"
          ? "Reminder completed"
          : "Reminder reopened"
      );

      setNow(new Date());
    } catch (error) {
      setError(error.message);
    }
  }

  async function handleSnooze(id, minutes) {
    setError("");
    setSuccess("");

    try {
      await postponeReminder(id, minutes);

      setSuccess(
        `Reminder postponed by ${minutes} minutes`
      );

      setNow(new Date());

      return true;
    } catch (error) {
      setError(error.message);

      return false;
    }
  }

  async function handleDelete() {
    if (!deleting) return;

    try {
      setDeleteError("");

      await removeReminder(deleting.id);

      setDeleting(null);

      setSuccess(
        "Reminder deleted successfully"
      );
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  return (
    <div className="space-y-6 min-w-0">

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h2 className="text-xl font-bold">
            Reminders
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Never miss an important deadline.
          </p>

        </div>

        <Button
          icon={Plus}
          disabled={saving}
          onClick={openAdd}
        >
          New Reminder
        </Button>

      </div>

      {/* FEEDBACK */}

      {success && (

        <div
          role="status"
          className="flex items-center gap-2 bg-success-light text-success rounded-xl p-4 text-sm"
        >

          <CircleCheck size={18} />

          {success}

        </div>

      )}

      {error && (

        <div
          role="alert"
          className="bg-danger-light text-danger rounded-xl p-4 text-sm"
        >
          {error}
        </div>

      )}

      {/* STATISTICS */}

      <ReminderStats statistics={statistics} />

      {/* OVERDUE ALERT */}

      {statistics.overdue > 0 && (

        <div className="flex flex-wrap items-center gap-3 bg-danger-light text-danger rounded-xl p-4">

          <BellRing size={22} />

          <div className="flex-1">

            <p className="font-semibold text-sm">
              {statistics.overdue} overdue reminder(s)
            </p>

            <p className="text-xs mt-1">
              Complete or reschedule your missed reminders.
            </p>

          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setFilters({
                ...initialFilters,
                status: "overdue",
              })
            }
          >
            View Overdue
          </Button>

        </div>

      )}

      {/* FILTERS */}

      <ReminderFilters
        filters={filters}
        onChange={setFilters}
      />

      <div className="flex items-center justify-between">

        <p className="text-sm text-text-secondary">
          Showing {visibleReminders.length} of {reminders.length} reminders
        </p>

        <button
          type="button"
          onClick={() => setFilters(initialFilters)}
          className="text-sm text-primary font-medium"
        >
          Reset Filters
        </button>

      </div>

      {/* REMINDER LIST */}

      {visibleReminders.length === 0 ? (

        <Card>

          <EmptyState
            icon={Bell}
            title="No reminders found"
            description="Create a reminder or change your filters."
            actionLabel="Create Reminder"
            onAction={openAdd}
          />

        </Card>

      ) : (

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">

          {visibleReminders.map((reminder) => (

            <ReminderCard
              key={reminder.id}
              reminder={reminder}
              now={now}
              saving={saving}
              onEdit={openEdit}
              onDelete={(reminder) => {
                setDeleteError("");
                setError("");
                setSuccess("");
                setDeleting(reminder);
              }}
              onStatusChange={handleStatusChange}
              onSnooze={handleSnooze}
            />

          ))}

        </div>

      )}

      {/* CREATE / EDIT MODAL */}

      <Modal
        open={formOpen}
        busy={saving}
        onClose={closeForm}
        title={
          editing
            ? "Edit Reminder"
            : "Create New Reminder"
        }
        description="Schedule an important activity."
      >

        {formOpen && (

          <ReminderForm
            key={editing?.id ?? "new"}
            reminder={editing}
            saving={saving}
            onSubmit={handleSave}
            onCancel={closeForm}
          />

        )}

      </Modal>

      {/* DELETE CONFIRMATION */}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Reminder"
        message={`Delete "${deleting?.title ?? ""}" permanently?`}
        loading={saving}
        error={deleteError}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
      />

    </div>
  );
}

export default Reminders;
