
import { useState } from "react";

import {
  Plus,
  TriangleAlert,
} from "lucide-react";

import useAcademic from "../../hooks/useAcademic";

import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import ProgressBar from "../../components/ui/ProgressBar";

import MarksStats from "../../components/academic/MarksStats";
import MarksForm from "../../components/academic/MarksForm";
import MarksTable from "../../components/academic/MarksTable";
import PerformanceChart from "../../components/academic/PerformanceChart";
import CGPAPredictor from "../../components/academic/CGPAPredictor";

import {
  getMarksStatistics,
  calculateCGPA,
} from "../../utils/marksUtils";

function Marks() {
  const {
    data,
    semesters,
    saving,
    addMark,
    editMark,
    removeMark,
  } = useAcademic();

  const [addingMark, setAddingMark] = useState(false);

  const [editingMark, setEditingMark] = useState(null);

  const [deletingMark, setDeletingMark] = useState(null);

  const [deleteError, setDeleteError] = useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  const [subjectFilter, setSubjectFilter] =
    useState("all");

  const {
    subjects = [],
    exams = [],
    marks = [],
    semester,
  } = data;

  const statistics = getMarksStatistics(
    subjects,
    marks
  );

  const completedSemesters = semesters.filter(
    (item) =>
      item.status === "completed" &&
      item.sgpa != null &&
      item.credits > 0
  );

  const cgpa = calculateCGPA(completedSemesters);

  const completedCredits = completedSemesters.reduce(
    (sum, item) => sum + item.credits,
    0
  );

  const availableExams = exams.filter(
    (exam) =>
      exam.status === "completed" &&
      !marks.some((mark) => mark.examId === exam.id)
  );

  const weakSubjects = statistics.performance.filter(
    (subject) =>
      subject.percentage !== null &&
      subject.percentage < 70
  );

  const filteredMarks = marks.filter(
    (mark) =>
      subjectFilter === "all" ||
      String(mark.subjectId) === subjectFilter
  );

  const formOpen =
    addingMark || Boolean(editingMark);

  function openAdd() {
    setEditingMark(null);
    setAddingMark(true);
    setSuccessMessage("");
  }

  function openEdit(mark) {
    setAddingMark(false);
    setEditingMark(mark);
    setSuccessMessage("");
  }

  function closeForm() {
    setAddingMark(false);
    setEditingMark(null);
  }

  async function handleSave(payload) {
    if (editingMark) {
      await editMark(editingMark.id, payload);

      setSuccessMessage(
        "Marks updated successfully"
      );
    } else {
      await addMark(payload);

      setSuccessMessage(
        "Marks added successfully"
      );
    }

    closeForm();
  }

  async function handleDelete() {
    if (!deletingMark || saving) return;

    try {
      setDeleteError("");

      await removeMark(deletingMark.id);

      setDeletingMark(null);

      setSuccessMessage(
        "Marks deleted successfully"
      );
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  return (
    <div className="space-y-6 min-w-0">

      {/* HEADER */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h2 className="text-xl font-bold">
            Marks & CGPA
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Track your academic results and performance.
          </p>

        </div>

        <Button
          icon={Plus}
          disabled={saving || availableExams.length === 0}
          onClick={openAdd}
        >
          Add Marks
        </Button>

      </div>

      {availableExams.length === 0 && (

        <p className="text-sm text-text-secondary">
          No completed examinations awaiting marks.
          Complete an exam or edit an existing result.
        </p>

      )}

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

      <MarksStats
        statistics={statistics}
        cgpa={cgpa}
        officialSGPA={semester?.sgpa}
      />

      {/* WEAK SUBJECTS */}

      {weakSubjects.length > 0 && (

        <div className="bg-warning-light rounded-xl p-4">

          <div className="flex items-center gap-2 text-warning mb-3">

            <TriangleAlert size={20} />

            <h3 className="font-semibold">
              Subjects Requiring Attention
            </h3>

          </div>

          {weakSubjects.map((subject) => (

            <p
              key={subject.subjectId}
              className="text-sm text-amber-900 mt-2"
            >
              {subject.name}:{" "}
              {subject.percentage.toFixed(1)}%.
              Consider additional revision and practice.
            </p>

          ))}

        </div>

      )}

      {/* PERFORMANCE AND PREDICTOR */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">

        <PerformanceChart
          performance={statistics.performance}
        />

        <CGPAPredictor
          key={cgpa}
          cgpa={cgpa}
          completedCredits={completedCredits}
        />

      </div>

      {/* SUBJECT-WISE GRADES */}

      <Card className="space-y-4">

        <div>

          <h3 className="font-semibold">
            Subject-wise Grades
          </h3>

          <p className="text-xs text-text-secondary">
            Estimated grades based on recorded assessments
          </p>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-3">

          {statistics.performance.map((subject) => (

            <div
              key={subject.subjectId}
              className="border border-border rounded-xl p-4 space-y-3"
            >

              <div className="flex justify-between items-start gap-2">

                <div>

                  <p className="font-medium">
                    {subject.name}
                  </p>

                  <p className="text-xs text-text-secondary">
                    {subject.code} · {subject.credits} Credits
                  </p>

                </div>

                <Badge
                  variant={
                    subject.gradePoint === null
                      ? "neutral"
                      : subject.gradePoint >= 8
                      ? "success"
                      : subject.gradePoint === 0
                      ? "danger"
                      : "warning"
                  }
                >
                  {subject.grade}
                </Badge>

              </div>

              <div className="flex justify-between text-sm">

                <span className="text-text-secondary">
                  Marks
                </span>

                <span className="font-medium">
                  {subject.totalMarks > 0
                    ? `${subject.obtainedMarks}/${subject.totalMarks}`
                    : "Not assessed"}
                </span>

              </div>

              <ProgressBar
                value={subject.percentage ?? 0}
                variant={
                  subject.percentage === null
                    ? "primary"
                    : subject.percentage < 40
                    ? "danger"
                    : subject.percentage < 70
                    ? "warning"
                    : "success"
                }
              />

              <p className="text-xs text-text-secondary">
                Grade Point: {subject.gradePoint ?? "N/A"}
              </p>

            </div>

          ))}

        </div>

      </Card>

      {/* SUBJECT FILTER */}

      <div className="flex justify-end">

        <select
          aria-label="Filter marks by subject"
          value={subjectFilter}
          onChange={(event) =>
            setSubjectFilter(event.target.value)
          }
          className="border border-border bg-surface rounded-lg px-3 py-2 text-sm"
        >

          <option value="all">All Subjects</option>

          {subjects.map((subject) => (

            <option
              key={subject.id}
              value={subject.id}
            >
              {subject.name}
            </option>

          ))}

        </select>

      </div>

      {/* MARKS TABLE */}

      <MarksTable
        marks={filteredMarks}
        subjects={subjects}
        exams={exams}
        onEdit={openEdit}
        onDelete={(mark) => {
          setDeletingMark(mark);
          setDeleteError("");
        }}
        saving={saving}
      />

      {/* ADD / EDIT MODAL */}

      <Modal
        open={formOpen}
        onClose={closeForm}
        busy={saving}
        title={editingMark ? "Edit Marks" : "Add Marks"}
        description="Record your examination performance."
      >

        {formOpen && (

          <MarksForm
            key={editingMark?.id ?? "new"}
            mark={editingMark}
            subjects={subjects}
            exams={exams}
            marks={marks}
            onSubmit={handleSave}
            onCancel={closeForm}
            saving={saving}
          />

        )}

      </Modal>

      {/* DELETE CONFIRMATION */}

      <ConfirmDialog
        open={Boolean(deletingMark)}
        onClose={() => setDeletingMark(null)}
        onConfirm={handleDelete}
        loading={saving}
        error={deleteError}
        title="Delete Marks"
        message="Are you sure you want to delete this marks record?"
      />

    </div>
  );
}

export default Marks;
