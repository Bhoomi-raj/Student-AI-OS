
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  Plus,
  CircleCheck,
} from "lucide-react";

import useProductivity from "../../hooks/useProductivity";

import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

import SessionStats from "../../components/productivity/SessionStats";
import SessionForm from "../../components/productivity/SessionForm";
import SessionFilters from "../../components/productivity/SessionFilters";
import SessionHistory from "../../components/productivity/SessionHistory";
import StudyTargets from "../../components/productivity/StudyTargets";
import StudyDistribution from "../../components/productivity/StudyDistribution";
import SessionSummary from "../../components/productivity/SessionSummary";
import StudyTargetForm from "../../components/productivity/StudyTargetForm";
import WeeklyActivity from "../../components/productivity/WeeklyActivity";

import {
  getSessionStatistics,
  filterSessions,
  sortSessions,
} from "../../utils/sessionUtils";

const initialFilters = {
  search: "",
  category: "all",
  source: "all",
  period: "all",
};

function StudySessions() {
  const {
    data,
    saving,
    addStudySession,
    editStudySession,
    removeStudySession,
    saveStudyTargets,
  } = useProductivity();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const [filters, setFilters] =
    useState(initialFilters);

  const [editingSession, setEditingSession] =
    useState(null);

  const [deletingSession, setDeletingSession] =
    useState(null);

  const [targetsOpen, setTargetsOpen] =
    useState(false);

  const [deleteError, setDeleteError] =
    useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  const sessions = data.studySessions ?? [];

  const statistics =
    getSessionStatistics(sessions);

  const visibleSessions = sortSessions(
    filterSessions(sessions, filters)
  );

  const isAdding =
    searchParams.get("action") === "log-session";

  const formOpen =
    isAdding || Boolean(editingSession);

  function openAddSession() {
    setEditingSession(null);
    setSuccessMessage("");

    const params =
      new URLSearchParams(searchParams);

    params.set("action", "log-session");

    setSearchParams(params);
  }

  function closeForm() {
    setEditingSession(null);

    const params =
      new URLSearchParams(searchParams);

    params.delete("action");

    setSearchParams(
      params,
      { replace: true }
    );
  }

  function openEditSession(session) {
    setEditingSession(session);
    setSuccessMessage("");

    const params =
      new URLSearchParams(searchParams);

    params.delete("action");

    setSearchParams(
      params,
      { replace: true }
    );
  }

  function openDeleteSession(session) {
    setDeleteError("");
    setSuccessMessage("");
    setDeletingSession(session);
  }

  async function handleSave(payload) {
    if (editingSession) {
      await editStudySession(
        editingSession.id,
        payload
      );

      setSuccessMessage(
        "Study session updated successfully"
      );
    } else {
      await addStudySession(payload);

      setSuccessMessage(
        "Study session logged successfully"
      );
    }

    closeForm();
  }

  async function handleDelete() {
    if (!deletingSession) return;

    try {
      setDeleteError("");

      await removeStudySession(
        deletingSession.id
      );

      setDeletingSession(null);

      setSuccessMessage(
        "Study session deleted successfully"
      );
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  async function handleSaveTargets(payload) {
    await saveStudyTargets(payload);

    setTargetsOpen(false);

    setSuccessMessage(
      "Study targets updated successfully"
    );
  }

  return (
    <div className="space-y-6 min-w-0">

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h2 className="text-xl font-bold">
            Study Sessions
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Track your study time and build consistency.
          </p>

        </div>

        <Button
          icon={Plus}
          disabled={saving}
          onClick={openAddSession}
        >
          Log Session
        </Button>

      </div>

      {/* SUCCESS MESSAGE */}

      {successMessage && (

        <div
          role="status"
          className="flex items-center gap-2 bg-success-light text-success rounded-xl p-4 text-sm"
        >

          <CircleCheck size={18} />

          {successMessage}

        </div>

      )}

      {/* STATISTICS */}

      <SessionStats
        statistics={statistics}
      />

      {/* TARGETS */}

      <StudyTargets
        statistics={statistics}
        settings={data.settings}
        saving={saving}
        onEdit={() => {
          setSuccessMessage("");
          setTargetsOpen(true);
        }}
      />

      {/* STUDY CHARTS */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        <WeeklyActivity
          activity={statistics.weeklyActivity}
          dailyGoal={data.settings.dailyStudyGoal}
          weeklyMinutes={statistics.weeklyMinutes}
        />

        <StudyDistribution
          sessions={sessions}
        />

      </div>

      {/* SESSION SUMMARY */}

      <SessionSummary
        statistics={statistics}
      />

      {/* HISTORY HEADER */}

      <div>

        <h3 className="text-lg font-semibold">
          Study History
        </h3>

        <p className="text-sm text-text-secondary mt-1">
          Review your manual and Pomodoro sessions.
        </p>

      </div>

      {/* FILTERS */}

      <SessionFilters
        filters={filters}
        onChange={setFilters}
      />

      <div className="flex justify-between items-center">

        <p className="text-sm text-text-secondary">

          Showing {visibleSessions.length} of{" "}
          {sessions.length} sessions

        </p>

        <button
          type="button"
          onClick={() =>
            setFilters(initialFilters)
          }
          className="text-sm font-medium text-primary"
        >
          Reset Filters
        </button>

      </div>

      {/* SESSION HISTORY */}

      <SessionHistory
        sessions={visibleSessions}
        tasks={data.tasks}
        saving={saving}
        onEdit={openEditSession}
        onDelete={openDeleteSession}
      />

      {/* CREATE / EDIT MODAL */}

      <Modal
        open={formOpen}
        busy={saving}
        onClose={closeForm}
        title={
          editingSession
            ? "Edit Study Session"
            : "Log Study Session"
        }
        description="Record your study activity."
      >

        {formOpen && (

          <SessionForm
            key={editingSession?.id ?? "new"}
            session={editingSession}
            tasks={data.tasks}
            saving={saving}
            onSubmit={handleSave}
            onCancel={closeForm}
          />

        )}

      </Modal>

      {/* DELETE CONFIRMATION */}

      <ConfirmDialog
        open={Boolean(deletingSession)}
        title="Delete Study Session"
        message={`Delete "${deletingSession?.title ?? ""}" from your study history?`}
        loading={saving}
        error={deleteError}
        onClose={() =>
          setDeletingSession(null)
        }
        onConfirm={handleDelete}
      />

      {/* STUDY TARGET SETTINGS */}

      <Modal
        open={targetsOpen}
        busy={saving}
        onClose={() =>
          setTargetsOpen(false)
        }
        title="Edit Study Targets"
        description="Set your daily and weekly study goals."
      >

        {targetsOpen && (

          <StudyTargetForm
            settings={data.settings}
            saving={saving}
            onSubmit={handleSaveTargets}
            onCancel={() =>
              setTargetsOpen(false)
            }
          />

        )}

      </Modal>

    </div>
  );
}

export default StudySessions;
