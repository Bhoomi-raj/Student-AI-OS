
import { useState } from "react";

import {
  Plus,
  FileCheck,
  TriangleAlert,
} from "lucide-react";

import useAcademic from "../../hooks/useAcademic";

import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";

import AssignmentStats from "../../components/academic/AssignmentStats";
import AssignmentForm from "../../components/academic/AssignmentForm";
import AssignmentCard from "../../components/academic/AssignmentCard";
import AssignmentFilters from "../../components/academic/AssignmentFilters";
import AssignmentProgress from "../../components/academic/AssignmentProgress";

import {
  sortAssignments,
  isAssignmentOverdue,
  isAssignmentCompleted,
  getAssignmentDaysRemaining,
  getAssignmentDeadlineLabel,
} from "../../utils/assignmentUtils";

function Assignments() {
  const {
    data,
    saving,
    addAssignment,
    editAssignment,
    removeAssignment,
    changeAssignmentStatus,
  } = useAcademic();

  const [addingAssignment, setAddingAssignment] =
    useState(false);

  const [editingAssignment, setEditingAssignment] =
    useState(null);

  const [deletingAssignment, setDeletingAssignment] =
    useState(null);

  const [deleteError, setDeleteError] =
    useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  const [filters, setFilters] = useState({
    search: "",
    subject: "all",
    status: "all",
    priority: "all",
  });

  const {
    assignments = [],
    subjects = [],
  } = data;

  const formOpen =
    addingAssignment || Boolean(editingAssignment);

  // DEADLINE ALERTS

  const urgentAssignments = sortAssignments(
    assignments.filter((assignment) => {
      if (isAssignmentCompleted(assignment)) {
        return false;
      }

      const days = getAssignmentDaysRemaining(
        assignment.dueDate
      );

      return days !== null && days <= 1;
    })
  );

  // FILTERING

  const filteredAssignments = sortAssignments(
    assignments.filter((assignment) => {
      const subject = subjects.find(
        (item) => item.id === assignment.subjectId
      );

      const matchesSearch =
        `${assignment.title} ${assignment.description || ""} ${subject?.name || ""}`
          .toLowerCase()
          .includes(filters.search.toLowerCase());

      const matchesSubject =
        filters.subject === "all" ||
        String(assignment.subjectId) === filters.subject;

      const matchesPriority =
        filters.priority === "all" ||
        assignment.priority === filters.priority;

      const matchesStatus =
        filters.status === "all" ||
        (
          filters.status === "overdue"
            ? isAssignmentOverdue(assignment)
            : assignment.status === filters.status
        );

      return (
        matchesSearch &&
        matchesSubject &&
        matchesPriority &&
        matchesStatus
      );
    })
  );

  // MODAL HANDLERS

  function openAdd() {
    setEditingAssignment(null);
    setAddingAssignment(true);
    setSuccessMessage("");
  }

  function openEdit(assignment) {
    setAddingAssignment(false);
    setEditingAssignment(assignment);
    setSuccessMessage("");
  }

  function closeForm() {
    setAddingAssignment(false);
    setEditingAssignment(null);
  }

  // SAVE

  async function handleSave(payload) {
    if (editingAssignment) {
      await editAssignment(
        editingAssignment.id,
        payload
      );

      setSuccessMessage(
        "Assignment updated successfully"
      );
    } else {
      await addAssignment(payload);

      setSuccessMessage(
        "Assignment added successfully"
      );
    }

    closeForm();
  }

  // DELETE

  async function handleDelete() {
    if (!deletingAssignment || saving) return;

    try {
      setDeleteError("");

      await removeAssignment(
        deletingAssignment.id
      );

      setDeletingAssignment(null);

      setSuccessMessage(
        "Assignment deleted successfully"
      );
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  // UPDATE STATUS

  async function handleStatusChange(
    assignmentId,
    status
  ) {
    await changeAssignmentStatus(
      assignmentId,
      status
    );

    setSuccessMessage(
      "Assignment status updated"
    );
  }

  return (
    <div className="space-y-6 min-w-0">

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h2 className="text-xl font-bold">
            Assignment Management
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Manage coursework, priorities and deadlines.
          </p>

        </div>

        <Button
          icon={Plus}
          disabled={saving || subjects.length === 0}
          onClick={openAdd}
        >
          Add Assignment
        </Button>

      </div>

      {/* SUCCESS MESSAGE */}

      {successMessage && (

        <div
          role="status"
          className="flex justify-between bg-success-light text-success rounded-lg p-3 text-sm"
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

      <AssignmentStats
        assignments={assignments}
      />

      {/* DEADLINE ALERTS */}

      {urgentAssignments.length > 0 && (

        <div className="bg-warning-light rounded-xl p-4">

          <div className="flex items-center gap-2 text-warning mb-3">

            <TriangleAlert size={20} />

            <h3 className="font-semibold">
              Assignment Deadline Alerts
            </h3>

          </div>

          <div className="space-y-2">

            {urgentAssignments.map((assignment) => (

              <p
                key={assignment.id}
                className={`text-sm ${
                  isAssignmentOverdue(assignment)
                    ? "text-danger"
                    : "text-amber-900"
                }`}
              >

                {assignment.title}
                {" — "}
                {getAssignmentDeadlineLabel(assignment)}

              </p>

            ))}

          </div>

        </div>

      )}

      {/* PROGRESS ANALYTICS */}

      <AssignmentProgress
        assignments={assignments}
      />

      {/* FILTERS */}

      <AssignmentFilters
        subjects={subjects}
        filters={filters}
        onChange={setFilters}
      />

      <p className="text-sm text-text-secondary">
        Showing {filteredAssignments.length} of{" "}
        {assignments.length} assignments
      </p>

      {/* ASSIGNMENT CARDS */}

      {filteredAssignments.length === 0 ? (

        <EmptyState
          icon={FileCheck}
          title="No assignments found"
          description="Add an assignment or change your filters."
        />

      ) : (

        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">

          {filteredAssignments.map((assignment) => (

            <AssignmentCard
              key={assignment.id}
              assignment={assignment}
              subject={subjects.find(
                (item) =>
                  item.id === assignment.subjectId
              )}
              onEdit={openEdit}
              onDelete={(item) => {
                setDeletingAssignment(item);
                setDeleteError("");
              }}
              onStatusChange={handleStatusChange}
              saving={saving}
            />

          ))}

        </div>

      )}

      {/* ADD / EDIT MODAL */}

      <Modal
        open={formOpen}
        onClose={closeForm}
        busy={saving}
        title={
          editingAssignment
            ? "Edit Assignment"
            : "Add Assignment"
        }
        description="Manage your coursework details."
      >

        {formOpen && (

          <AssignmentForm
            key={editingAssignment?.id ?? "new"}
            assignment={editingAssignment}
            subjects={subjects}
            onSubmit={handleSave}
            onCancel={closeForm}
            saving={saving}
          />

        )}

      </Modal>

      {/* DELETE CONFIRMATION */}

      <ConfirmDialog
        open={Boolean(deletingAssignment)}
        onClose={() => setDeletingAssignment(null)}
        onConfirm={handleDelete}
        loading={saving}
        error={deleteError}
        title="Delete Assignment"
        message="Are you sure you want to delete this assignment?"
      />

    </div>
  );
}

export default Assignments;
