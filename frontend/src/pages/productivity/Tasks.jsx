
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  Plus,
  ListTodo,
  TriangleAlert,
  CircleCheck,
  Clock,
} from "lucide-react";

import useProductivity from "../../hooks/useProductivity";

import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Modal from "../../components/ui/Modal";
import ProgressBar from "../../components/ui/ProgressBar";
import EmptyState from "../../components/ui/EmptyState";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

import TaskStats from "../../components/productivity/TaskStats";
import TaskForm from "../../components/productivity/TaskForm";
import TaskFilters from "../../components/productivity/TaskFilters";
import TaskList from "../../components/productivity/TaskList";
import TaskKanban from "../../components/productivity/TaskKanban";

import {
  getTaskStatistics,
  filterTasks,
  sortTasks,
} from "../../utils/taskUtils";

import {
  formatStudyDuration,
} from "../../utils/productivityUtils";

const initialFilters = {
  search: "",
  category: "all",
  priority: "all",
  status: "all",
  sortBy: "deadline",
};

function Tasks() {
  const {
    data,
    saving,
    addTask,
    editTask,
    removeTask,
    changeTaskStatus,
  } = useProductivity();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const [filters, setFilters] =
    useState(initialFilters);

  const [view, setView] = useState("kanban");

  const [editingTask, setEditingTask] =
    useState(null);

  const [deletingTask, setDeletingTask] =
    useState(null);

  const [initialStatus, setInitialStatus] =
    useState("pending");

  const [deleteError, setDeleteError] =
    useState("");

  const [actionError, setActionError] =
    useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  const tasks = data.tasks ?? [];

  const statistics = getTaskStatistics(tasks);

  const visibleTasks = sortTasks(
    filterTasks(tasks, filters),
    filters.sortBy
  );

  const isAdding =
    searchParams.get("action") === "add-task";

  const formOpen =
    isAdding || Boolean(editingTask);

  function openAddTask(status = "pending") {
    setEditingTask(null);
    setInitialStatus(status);
    setActionError("");
    setSuccessMessage("");

    const params = new URLSearchParams(searchParams);

    params.set("action", "add-task");

    setSearchParams(params);
  }

  function closeForm() {
    setEditingTask(null);
    setInitialStatus("pending");

    const params = new URLSearchParams(searchParams);

    params.delete("action");

    setSearchParams(params, { replace: true });
  }

  function openEditTask(task) {
    setActionError("");
    setSuccessMessage("");

    setEditingTask(task);

    const params = new URLSearchParams(searchParams);

    params.delete("action");

    setSearchParams(params, { replace: true });
  }

  function openDeleteTask(task) {
    setDeleteError("");
    setDeletingTask(task);
    setSuccessMessage("");
    setActionError("");
  }

  async function handleSave(payload) {
    if (editingTask) {
      await editTask(editingTask.id, payload);

      setSuccessMessage(
        "Task updated successfully"
      );
    } else {
      await addTask(payload);

      setSuccessMessage(
        "Task created successfully"
      );
    }

    closeForm();
  }

  async function handleDelete() {
    if (!deletingTask) return;

    try {
      setDeleteError("");

      await removeTask(deletingTask.id);

      setDeletingTask(null);

      setSuccessMessage(
        "Task deleted successfully"
      );
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  async function handleStatusChange(taskId, status) {
    try {
      setActionError("");
      setSuccessMessage("");

      await changeTaskStatus(taskId, status);

      setSuccessMessage(
        "Task status updated"
      );
    } catch (error) {
      setActionError(
        error.message || "Unable to update task"
      );
    }
  }

  return (
    <div className="space-y-6 min-w-0">

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h2 className="text-xl font-bold">
            Task Management
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Organize your tasks, priorities and deadlines.
          </p>

        </div>

        <Button
          icon={Plus}
          disabled={saving}
          onClick={() => openAddTask()}
        >
          Add Task
        </Button>

      </div>

      {/* FEEDBACK */}

      {successMessage && (
        <div
          role="status"
          className="flex items-center gap-2 bg-success-light text-success rounded-xl p-4 text-sm"
        >
          <CircleCheck size={18} />
          {successMessage}
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="bg-danger-light text-danger rounded-xl p-4 text-sm"
        >
          {actionError}
        </div>
      )}

      {/* STATISTICS */}

      <TaskStats statistics={statistics} />

      {/* OVERDUE ALERT */}

      {statistics.overdue > 0 && (

        <div className="flex items-center gap-3 bg-danger-light text-danger rounded-xl p-4">

          <TriangleAlert
            size={22}
            className="shrink-0"
          />

          <div className="flex-1">

            <p className="font-semibold text-sm">
              Overdue Tasks
            </p>

            <p className="text-xs mt-1">
              You have {statistics.overdue} overdue
              task(s) requiring attention.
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
            View
          </Button>

        </div>

      )}

      {/* COMPLETION PROGRESS */}

      <Card>

        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">

          <div>

            <h3 className="font-semibold">
              Task Completion
            </h3>

            <p className="text-xs text-text-secondary mt-1">
              {statistics.completed} of{" "}
              {statistics.total} tasks completed
            </p>

          </div>

          <p className="text-2xl font-bold text-primary">
            {statistics.completionRate}%
          </p>

        </div>

        <ProgressBar
          value={statistics.completionRate}
          variant="success"
        />

        <div className="flex items-center gap-2 text-xs text-text-secondary mt-4">

          <Clock size={16} />

          Estimated unfinished workload:{" "}
          {formatStudyDuration(
            statistics.remainingMinutes
          )}

        </div>

      </Card>

      {/* FILTERS */}

      <TaskFilters
        filters={filters}
        onChange={setFilters}
        view={view}
        setView={setView}
      />

      <div className="flex items-center justify-between">

        <p className="text-sm text-text-secondary">
          Showing {visibleTasks.length} of{" "}
          {tasks.length} tasks
        </p>

        <button
          type="button"
          onClick={() =>
            setFilters(initialFilters)
          }
          className="text-sm text-primary font-medium"
        >
          Reset Filters
        </button>

      </div>

      {/* TASK VIEWS */}

      {visibleTasks.length === 0 ? (

        <Card>

          <EmptyState
            icon={ListTodo}
            title={
              tasks.length === 0
                ? "No tasks yet"
                : "No matching tasks"
            }
            description={
              tasks.length === 0
                ? "Create your first task to get started."
                : "Try changing your search or filters."
            }
            actionLabel={
              tasks.length === 0
                ? "Add Task"
                : "Reset Filters"
            }
            onAction={
              tasks.length === 0
                ? () => openAddTask()
                : () => setFilters(initialFilters)
            }
          />

        </Card>

      ) : view === "kanban" ? (

        <TaskKanban
          tasks={visibleTasks}
          onAdd={openAddTask}
          onEdit={openEditTask}
          onDelete={openDeleteTask}
          onStatusChange={handleStatusChange}
          saving={saving}
        />

      ) : (

        <TaskList
          tasks={visibleTasks}
          onEdit={openEditTask}
          onDelete={openDeleteTask}
          onStatusChange={handleStatusChange}
          saving={saving}
        />

      )}

      {/* CREATE AND EDIT MODAL */}

      <Modal
        open={formOpen}
        onClose={closeForm}
        busy={saving}
        title={
          editingTask
            ? "Edit Task"
            : "Create New Task"
        }
        description="Manage your task details."
      >

        {formOpen && (

          <TaskForm
            key={editingTask?.id ?? "new"}
            task={editingTask}
            initialStatus={initialStatus}
            onSubmit={handleSave}
            onCancel={closeForm}
            saving={saving}
          />

        )}

      </Modal>

      {/* DELETE CONFIRMATION */}

      <ConfirmDialog
        open={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        onConfirm={handleDelete}
        loading={saving}
        error={deleteError}
        title="Delete Task"
        message={`Are you sure you want to delete "${deletingTask?.title ?? ""}"? This action cannot be undone.`}
      />

    </div>
  );
}

export default Tasks;
