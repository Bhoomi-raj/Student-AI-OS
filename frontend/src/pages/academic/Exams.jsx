
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  Plus,
  ClipboardList,
  TriangleAlert,
} from "lucide-react";

import useAcademic from "../../hooks/useAcademic";

import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";

import ExamStats from "../../components/academic/ExamStats";
import ExamCard from "../../components/academic/ExamCard";
import ExamForm from "../../components/academic/ExamForm";
import ExamCalendar from "../../components/academic/ExamCalendar";

import {

  getDaysRemaining,
  sortExams,
} from "../../utils/examUtils";

function Exams() {
  const {
    data,
    saving,
    addExam,
    editExam,
    removeExam,

  } = useAcademic();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const [editingExam, setEditingExam] =
    useState(null);

  const [deletingExam, setDeletingExam] =
    useState(null);

  const [filter, setFilter] = useState("all");

  const [search, setSearch] = useState("");

  const [deleteError, setDeleteError] =
    useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  const {
    exams = [],
    subjects = [],
  } = data;

  const isAdding =
    searchParams.get("action") === "add-exam";

  const formOpen =
    isAdding || Boolean(editingExam);

  const urgentExams = sortExams(
    exams.filter(
      (exam) => exam.status === "upcoming" && getDaysRemaining(exam.date) >= 0 && getDaysRemaining(exam.date) <= 3
    )
  );

  const filteredExams = sortExams(
    exams.filter((exam) => {
      const subject = subjects.find(
        (item) => item.id === exam.subjectId
      );

      const matchesSearch =
        `${subject?.name || ""} ${subject?.code || ""} ${exam.type} ${exam.name || ""}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" ||
        exam.status === filter;

      return matchesSearch && matchesFilter;
    })
  );

  function openAdd() {
    setEditingExam(null);
    setSuccessMessage("");

    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);

      params.set("action", "add-exam");

      return params;
    });
  }

  function closeForm() {
    setEditingExam(null);

    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);

      params.delete("action");

      return params;
    }, { replace: true });
  }

  function openEdit(exam) {
    if (saving) return;

    setEditingExam(exam);
    setSuccessMessage("");
  }

  function openDelete(exam) {
    setDeletingExam(exam);
    setDeleteError("");
  }

  async function handleSave(payload) {
    if (editingExam) {
      await editExam(editingExam.id, payload);

      setSuccessMessage(
        "Exam updated successfully"
      );
    } else {
      await addExam(payload);

      setSuccessMessage(
        "Exam added successfully"
      );
    }

    closeForm();
  }

  async function handleDelete() {
    if (!deletingExam || saving) return;

    try {
      setDeleteError("");

      await removeExam(deletingExam.id);

      setDeletingExam(null);

      setSuccessMessage(
        "Exam deleted successfully"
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
            Exam Management
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Manage examination schedules and syllabus.
          </p>

        </div>

        <Button
          icon={Plus}
          disabled={saving || subjects.length === 0}
          onClick={openAdd}
        >
          Add Exam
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

      <ExamStats exams={exams} />

      {/* URGENT EXAMS */}

      {urgentExams.length > 0 && (

        <div className="bg-warning-light rounded-xl p-4">

          <div className="flex items-center gap-2 text-warning mb-3">

            <TriangleAlert size={20} />

            <h3 className="font-semibold">
              Upcoming Exam Alert
            </h3>

          </div>

          <div className="space-y-2">

            {urgentExams.map((exam) => {
              const subject = subjects.find(
                (item) => item.id === exam.subjectId
              );

              return (
                <p
                  key={exam.id}
                  className="text-sm text-amber-900"
                >
                  {subject?.name || exam.type}
                  {" — "}
                  {getDaysRemaining(exam.date)} days left,
                  {" "}
                  
                  Prioritize revision.
                </p>
              );
            })}

          </div>

        </div>

      )}

      {/* FILTERS */}

      <Card>

        <div className="flex flex-wrap gap-3">

          <input
            aria-label="Search exams"
            type="search"
            placeholder="Search examinations..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            className="flex-1 min-w-40 border border-border rounded-lg px-3 py-2 text-sm"
          />

          <select
            aria-label="Filter exam status"
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value)
            }
            className="border border-border rounded-lg px-3 py-2 text-sm bg-surface"
          >

            <option value="all">All Exams</option>
            <option value="upcoming">Upcoming</option>
            <option value="completed">Past Exams</option>

          </select>

        </div>

      </Card>

      {/* EXAM CARDS */}

      {filteredExams.length === 0 ? (

        <EmptyState
          icon={ClipboardList}
          title="No examinations found"
          description="Add an exam or change your filters."
        />

      ) : (

        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">

          {filteredExams.map((exam) => (

            <ExamCard
              key={exam.id}
              exam={exam}
              subject={subjects.find(
                (item) => item.id === exam.subjectId
              )}
              onEdit={openEdit}
              onDelete={openDelete}

              saving={saving}
            />

          ))}

        </div>

      )}

      {/* EXAM CALENDAR */}

      <ExamCalendar
        exams={exams}
        subjects={subjects}
        onSelectExam={openEdit}
      />

      {/* CREATE / EDIT MODAL */}

      <Modal
        open={formOpen}
        onClose={closeForm}
        busy={saving}
        title={editingExam ? "Edit Exam" : "Add Exam"}
        description="Manage your examination details."
      >

        {formOpen && (

          <ExamForm
            key={editingExam?.id ?? "new"}
            exam={editingExam}
            subjects={subjects}
            exams={exams}
            onSubmit={handleSave}
            onCancel={closeForm}
            saving={saving}
          />

        )}

      </Modal>

      {/* DELETE CONFIRMATION */}

      <ConfirmDialog
        open={Boolean(deletingExam)}
        onClose={() => setDeletingExam(null)}
        onConfirm={handleDelete}
        loading={saving}
        error={deleteError}
        title="Delete Examination"
        message="Are you sure you want to delete this examination?"
      />

    </div>
  );
}

export default Exams;

