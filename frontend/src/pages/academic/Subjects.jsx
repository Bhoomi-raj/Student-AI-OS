
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  Plus,
  BookOpen,
  Layers,
  CalendarCheck,
  Pencil,
  Trash2,
} from "lucide-react";

import useAcademic from "../../hooks/useAcademic";

import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";

import StatsCard from "../../components/dashboard/StatsCard";

import SubjectCard from "../../components/academic/SubjectCard";
import SubjectForm from "../../components/academic/SubjectForm";
import SubjectFilters from "../../components/academic/SubjectFilters";
import SubjectTable from "../../components/academic/SubjectTable";

function Subjects() {
  const {
    data,
    saving,
    addSubject,
    editSubject,
    removeSubject,
  } = useAcademic();

  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [view, setView] = useState("grid");

  const [editingSubject, setEditingSubject] = useState(null);
  const [deletingSubject, setDeletingSubject] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  const isAdding =
    searchParams.get("action") === "add-subject";

  const formOpen = isAdding || Boolean(editingSubject);

  const {
    subjects,
    statistics,
    attendanceTarget,
  } = data;

  const query = search.trim().toLowerCase();

  const filteredSubjects = subjects.filter((subject) => {
    const matchesSearch = [
      subject.name,
      subject.code,
      subject.faculty,
    ].some((value) =>
      value.toLowerCase().includes(query)
    );

    const matchesType =
      type === "all" || subject.type === type;

    return matchesSearch && matchesType;
  });

  function openAddModal() {
    setEditingSubject(null);
    setSuccessMessage("");

    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);
      params.set("action", "add-subject");
      return params;
    });
  }

  function closeForm() {
    setEditingSubject(null);

    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);
      params.delete("action");
      return params;
    }, { replace: true });
  }

  function openEditModal(subject) {
    setSuccessMessage("");
    setEditingSubject(subject);
  }

  function openDeleteModal(subject) {
    setDeleteError("");
    setSuccessMessage("");
    setDeletingSubject(subject);
  }

  async function handleSave(payload) {
    if (editingSubject) {
      await editSubject(editingSubject.id, payload);
      setSuccessMessage("Subject updated successfully");
    } else {
      await addSubject(payload);
      setSuccessMessage("Subject added successfully");
    }

    closeForm();
  }

  async function handleDelete() {
    if (!deletingSubject || saving) return;

    try {
      setDeleteError("");

      await removeSubject(deletingSubject.id);

      setDeletingSubject(null);
      setSuccessMessage("Subject deleted successfully");
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  return (
    <div className="space-y-6 min-w-0">

      {/* Page Header */}

      <div className="flex flex-wrap items-center
        justify-between gap-4">

        <div>
          <h2 className="text-xl font-bold">
            My Subjects
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Manage your enrolled subjects.
          </p>
        </div>

        <Button
          icon={Plus}
          onClick={openAddModal}
        >
          Add Subject
        </Button>

      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1
        sm:grid-cols-2 xl:grid-cols-3 gap-4">

        <StatsCard
          title="Total Subjects"
          value={statistics.totalSubjects}
          description="Enrolled subjects"
          icon={BookOpen}
          variant="primary"
        />

        <StatsCard
          title="Total Credits"
          value={statistics.totalCredits}
          description="Semester credits"
          icon={Layers}
          variant="primary"
        />

        <StatsCard
          title="Overall Attendance"
          value={
            statistics.attendance === null
              ? "N/A"
              : `${statistics.attendance}%`
          }
          description={`Target: ${attendanceTarget}%`}
          icon={CalendarCheck}
          variant={
            statistics.attendance === null
              ? "primary"
              : statistics.attendance < attendanceTarget
              ? "danger"
              : "success"
          }
        />

      </div>

      {/* Success Feedback */}

      {successMessage && (
        <div
          role="status"
          className="flex items-center justify-between
            bg-success-light text-emerald-800
            rounded-lg p-3 text-sm"
        >
          {successMessage}

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            className="font-medium"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filters */}

      <SubjectFilters
        search={search}
        setSearch={setSearch}
        type={type}
        setType={setType}
        view={view}
        setView={setView}
      />

      <p className="text-sm text-text-secondary">
        Showing {filteredSubjects.length} of {subjects.length} subjects
      </p>

      {/* Subject Results */}

      {filteredSubjects.length === 0 ? (

        <EmptyState
          icon={BookOpen}
          title={
            subjects.length === 0
              ? "No subjects yet"
              : "No matching subjects"
          }
          description={
            subjects.length === 0
              ? "Add your first subject to get started."
              : "Try changing your search or filters."
          }
          actionLabel={
            subjects.length === 0
              ? "Add Subject"
              : "Clear Filters"
          }
          onAction={
            subjects.length === 0
              ? openAddModal
              : () => {
                  setSearch("");
                  setType("all");
                }
          }
        />

      ) : view === "grid" ? (

        <div className="grid grid-cols-1
          sm:grid-cols-2 xl:grid-cols-3 gap-4">

          {filteredSubjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              attendanceTarget={attendanceTarget}
              actions={
                <div className="flex gap-2">

                  <Button
                    variant="outline"
                    size="sm"
                    icon={Pencil}
                    className="flex-1"
                    onClick={() => openEditModal(subject)}
                  >
                    Edit
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    icon={Trash2}
                    className="text-danger"
                    onClick={() => openDeleteModal(subject)}
                  >
                    Delete
                  </Button>

                </div>
              }
            />
          ))}

        </div>

      ) : (

        <SubjectTable
          subjects={filteredSubjects}
          attendanceTarget={attendanceTarget}
          onEdit={openEditModal}
          onDelete={openDeleteModal}
        />

      )}

      {/* Create and Edit Modal */}

      <Modal
        open={formOpen}
        onClose={closeForm}
        busy={saving}
        title={
          editingSubject
            ? "Edit Subject"
            : "Add New Subject"
        }
        description="Manage your subject information."
      >

        {formOpen && (
          <SubjectForm
            key={editingSubject?.id ?? "new"}
            subject={editingSubject}
            onSubmit={handleSave}
            onCancel={closeForm}
            saving={saving}
          />
        )}

      </Modal>

      {/* Delete Confirmation */}

      <ConfirmDialog
        open={Boolean(deletingSubject)}
        onClose={() => setDeletingSubject(null)}
        onConfirm={handleDelete}
        loading={saving}
        error={deleteError}
        title="Delete Subject"
        message={`Are you sure you want to delete ${
          deletingSubject?.name || "this subject"
        }? This action cannot be undone.`}
      />

    </div>
  );
}

export default Subjects;
