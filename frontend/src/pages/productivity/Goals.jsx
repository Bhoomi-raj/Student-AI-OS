
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  Plus,
  Target,
  CircleCheck,
  TriangleAlert,
} from "lucide-react";

import useProductivity from "../../hooks/useProductivity";

import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import EmptyState from "../../components/ui/EmptyState";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

import GoalStats from "../../components/productivity/GoalStats";
import GoalCard from "../../components/productivity/GoalCard";
import GoalForm from "../../components/productivity/GoalForm";
import GoalProgressForm from "../../components/productivity/GoalProgressForm";
import GoalFilters from "../../components/productivity/GoalFilters";
import GoalDistribution from "../../components/productivity/GoalDistribution";

import {
  getGoalStatistics,
  filterGoals,
  sortGoals,
} from "../../utils/goalUtils";

const initialFilters = {
  search: "",
  category: "all",
  period: "all",
  status: "all",
};

function Goals() {
  const {
    data,
    saving,
    addGoal,
    editGoal,
    removeGoal,
    changeGoalProgress,
  } = useProductivity();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const [filters, setFilters] =
    useState(initialFilters);

  const [editingGoal, setEditingGoal] =
    useState(null);

  const [deletingGoal, setDeletingGoal] =
    useState(null);

  const [progressGoal, setProgressGoal] =
    useState(null);

  const [deleteError, setDeleteError] =
    useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  const goals = data.goals ?? [];

  const statistics = getGoalStatistics(goals);

  const visibleGoals = sortGoals(
    filterGoals(goals, filters)
  );

  const isAdding =
    searchParams.get("action") === "add-goal";

  const formOpen =
    isAdding || Boolean(editingGoal);

  function openAddGoal() {
    setEditingGoal(null);
    setSuccessMessage("");

    const params = new URLSearchParams(searchParams);

    params.set("action", "add-goal");

    setSearchParams(params);
  }

  function closeForm() {
    setEditingGoal(null);

    const params = new URLSearchParams(searchParams);

    params.delete("action");

    setSearchParams(params, { replace: true });
  }

  function openEditGoal(goal) {
    setEditingGoal(goal);
    setSuccessMessage("");

    const params = new URLSearchParams(searchParams);

    params.delete("action");

    setSearchParams(params, { replace: true });
  }

  function openDeleteGoal(goal) {
    setDeleteError("");
    setSuccessMessage("");
    setDeletingGoal(goal);
  }

  async function handleSave(payload) {
    if (editingGoal) {
      await editGoal(editingGoal.id, payload);

      setSuccessMessage(
        "Goal updated successfully"
      );
    } else {
      await addGoal(payload);

      setSuccessMessage(
        "Goal created successfully"
      );
    }

    closeForm();
  }

  async function handleProgress(value) {
    if (!progressGoal) return;

    await changeGoalProgress(
      progressGoal.id,
      value
    );

    setSuccessMessage(
      value >= progressGoal.targetValue
        ? "Congratulations! You achieved your goal."
        : "Goal progress updated successfully"
    );

    setProgressGoal(null);
  }

  async function handleDelete() {
    if (!deletingGoal) return;

    try {
      setDeleteError("");

      await removeGoal(deletingGoal.id);

      setDeletingGoal(null);

      setSuccessMessage(
        "Goal deleted successfully"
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
            My Goals
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Set meaningful goals and track your progress.
          </p>

        </div>

        <Button
          icon={Plus}
          disabled={saving}
          onClick={openAddGoal}
        >
          New Goal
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

      <GoalStats statistics={statistics} />

      {/* OVERDUE ALERT */}

      {statistics.overdue > 0 && (

        <div className="flex flex-wrap items-center gap-3 bg-danger-light text-danger rounded-xl p-4">

          <TriangleAlert size={22} />

          <div className="flex-1">

            <p className="font-semibold text-sm">

              {statistics.overdue} overdue goal(s)

            </p>

            <p className="text-xs mt-1">
              Review your deadlines and update your progress.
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

      {/* GOAL ANALYTICS */}

      <GoalDistribution statistics={statistics} />

      {/* FILTERS */}

      <GoalFilters
        filters={filters}
        onChange={setFilters}
      />

      <div className="flex items-center justify-between">

        <p className="text-sm text-text-secondary">
          Showing {visibleGoals.length} of {goals.length} goals
        </p>

        <button
          type="button"
          className="text-sm font-medium text-primary"
          onClick={() => setFilters(initialFilters)}
        >
          Reset Filters
        </button>

      </div>

      {/* GOAL GRID */}

      {visibleGoals.length === 0 ? (

        <Card>

          <EmptyState
            icon={Target}
            title="No goals found"
            description="Create a new goal or change your filters."
            actionLabel="Create Goal"
            onAction={openAddGoal}
          />

        </Card>

      ) : (

        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-5">

          {visibleGoals.map((goal) => (

            <GoalCard
              key={goal.id}
              goal={goal}
              saving={saving}
              onEdit={openEditGoal}
              onDelete={openDeleteGoal}
              onUpdateProgress={(goal) => {
                setSuccessMessage("");
                setProgressGoal(goal);
              }}
            />

          ))}

        </div>

      )}

      {/* CREATE / EDIT MODAL */}

      <Modal
        open={formOpen}
        busy={saving}
        onClose={closeForm}
        title={editingGoal ? "Edit Goal" : "Create New Goal"}
        description="Define a measurable personal target."
      >

        {formOpen && (

          <GoalForm
            key={editingGoal?.id ?? "new"}
            goal={editingGoal}
            saving={saving}
            onSubmit={handleSave}
            onCancel={closeForm}
          />

        )}

      </Modal>

      {/* PROGRESS MODAL */}

      <Modal
        open={Boolean(progressGoal)}
        busy={saving}
        onClose={() => setProgressGoal(null)}
        title="Update Goal Progress"
        description="Record your latest achievement."
      >

        {progressGoal && (

          <GoalProgressForm
            key={progressGoal.id}
            goal={progressGoal}
            saving={saving}
            onSubmit={handleProgress}
            onCancel={() => setProgressGoal(null)}
          />

        )}

      </Modal>

      {/* DELETE CONFIRMATION */}

      <ConfirmDialog
        open={Boolean(deletingGoal)}
        title="Delete Goal"
        message={`Delete "${deletingGoal?.title ?? ""}" permanently?`}
        loading={saving}
        error={deleteError}
        onClose={() => setDeletingGoal(null)}
        onConfirm={handleDelete}
      />

    </div>
  );
}

export default Goals;
