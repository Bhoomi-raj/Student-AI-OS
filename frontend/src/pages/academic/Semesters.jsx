
import { useState } from "react";
import { Plus, Layers } from "lucide-react";

import useAcademic from "../../hooks/useAcademic";

import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";

import SemesterStats from "../../components/academic/SemesterStats";
import SemesterForm from "../../components/academic/SemesterForm";
import SemesterCard from "../../components/academic/SemesterCard";
import SemesterFinalizeForm from "../../components/academic/SemesterFinalizeForm";
import SemesterPerformance from "../../components/academic/SemesterPerformance";

import {
  sortSemesters,
} from "../../utils/semesterUtils";

function Semesters() {
  const {
    data,
    semesters,
    selectedSemesterId,
    selectSemester,
    saving,
    addSemester,
    editSemester,
    removeSemester,
    setActiveSemester,
    completeSemester,
  } = useAcademic();

  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [finalizing, setFinalizing] = useState(null);
  const [activating, setActivating] = useState(null);

  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [successMessage, setSuccessMessage] =
    useState("");

  const activeSemester = semesters.find(
    (item) => item.status === "active"
  );

  const sortedSemesters = sortSemesters(semesters);

  const formOpen = adding || Boolean(editing);

  function closeForm() {
    setAdding(false);
    setEditing(null);
  }

  // CREATE / EDIT

  async function handleSave(payload) {
    if (editing) {
      await editSemester(editing.id, payload);

      setSuccessMessage(
        "Semester updated successfully"
      );
    } else {
      await addSemester(payload);

      setSuccessMessage(
        "Semester created successfully"
      );
    }

    closeForm();
  }

  // DELETE

  async function handleDelete() {
    if (!deleting || saving) return;

    try {
      setDeleteError("");

      await removeSemester(deleting.id);

      setDeleting(null);

      setSuccessMessage(
        "Semester deleted successfully"
      );
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  // ACTIVATE

  async function handleActivate() {
    if (!activating || saving) return;

    try {
      setError("");

      const semesterId = activating.id;

      await setActiveSemester(semesterId);

      selectSemester(semesterId);

      setActivating(null);

      setSuccessMessage(
        "Semester activated successfully"
      );
    } catch (error) {
      setError(error.message);
    }
  }

  // FINALIZE

  async function handleFinalize(sgpa) {
    if (!finalizing || saving) return;

    await completeSemester(
      finalizing.id,
      sgpa
    );

    setFinalizing(null);

    setSuccessMessage(
      "Semester finalized successfully"
    );
  }

  return (
    <div className="space-y-6 min-w-0">

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h2 className="text-xl font-bold">
            Semester Management
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Manage your academic semesters and history.
          </p>

        </div>

        <Button
          icon={Plus}
          disabled={saving}
          onClick={() => {
            setEditing(null);
            setAdding(true);
            setSuccessMessage("");
          }}
        >
          Add Semester
        </Button>

      </div>

      {/* SUCCESS MESSAGE */}

      {successMessage && (

        <div
          role="status"
          className="flex justify-between gap-3 bg-success-light text-success rounded-lg p-3 text-sm"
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

      <SemesterStats
        semesters={semesters}
        cgpa={data?.statistics?.cgpa}
      />

      {/* ACTIVE SEMESTER BANNER */}

      {activeSemester ? (

        <div className="rounded-xl p-6 text-white bg-linear-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB]">

          <p className="text-sm text-blue-200">
            CURRENT ACTIVE SEMESTER
          </p>

          <h2 className="text-3xl font-bold mt-2">
            Semester {activeSemester.number}
          </h2>

          <p className="text-blue-100 mt-2">
            Academic Year {activeSemester.academicYear}
          </p>

          {data?.semester?.id === activeSemester.id && (

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6">

              <div>
                <p className="text-xs text-blue-200">
                  Subjects
                </p>

                <p className="text-2xl font-semibold">
                  {data?.statistics?.totalSubjects}
                </p>
              </div>

              <div>
                <p className="text-xs text-blue-200">
                  Credits
                </p>

                <p className="text-2xl font-semibold">
                  {data?.statistics?.totalCredits}
                </p>
              </div>

              <div>
                <p className="text-xs text-blue-200">
                  Attendance
                </p>

                <p className="text-2xl font-semibold">
                  {data?.statistics?.attendance == null
                    ? "—"
                    : `${data?.statistics?.attendance}%`}
                </p>
              </div>

            </div>

          )}

          <div className="flex flex-wrap gap-3 mt-6">

            <Button
              variant="white"
              disabled={
                saving ||
                selectedSemesterId === activeSemester.id
              }
              onClick={() =>
                selectSemester(activeSemester.id)
              }
            >
              View Current Semester
            </Button>

          </div>

        </div>

      ) : (

        <div className="bg-warning-light rounded-xl p-4 text-sm text-warning">
          No active semester. Create or activate an
          upcoming semester to continue.
        </div>

      )}

      {/* PERFORMANCE CHART */}

      <SemesterPerformance
        semesters={semesters}
      />

      {/* SEMESTER CARDS */}

      <div>

        <h3 className="text-lg font-semibold mb-4">
          Academic History
        </h3>

        {sortedSemesters.length === 0 ? (

          <EmptyState
            icon={Layers}
            title="No semesters found"
            description="Create your first academic semester."
          />

        ) : (

          <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">

            {sortedSemesters.map((semester) => (

              <SemesterCard
                key={semester.id}
                semester={semester}
                selected={
                  selectedSemesterId === semester.id
                }
                saving={saving}
                hasActiveSemester={
                  Boolean(activeSemester)
                }
                onSelect={selectSemester}
                onEdit={(item) => {
                  setAdding(false);
                  setEditing(item);
                  setSuccessMessage("");
                }}
                onDelete={(item) => {
                  setDeleting(item);
                  setDeleteError("");
                }}
                onActivate={(item) => {
                  setActivating(item);
                  setError("");
                }}
                onFinalize={setFinalizing}
              />

            ))}

          </div>

        )}

      </div>

      {/* ADD / EDIT MODAL */}

      <Modal
        open={formOpen}
        onClose={closeForm}
        busy={saving}
        title={
          editing ? "Edit Semester" : "Add Semester"
        }
      >

        {formOpen && (

          <SemesterForm
            key={editing?.id ?? "new"}
            semester={editing}
            semesters={semesters}
            onSubmit={handleSave}
            onCancel={closeForm}
            saving={saving}
          />

        )}

      </Modal>

      {/* FINALIZE MODAL */}

      <Modal
        open={Boolean(finalizing)}
        onClose={() => setFinalizing(null)}
        busy={saving}
        title="Complete Academic Semester"
      >

        {finalizing && (

          <SemesterFinalizeForm
            key={finalizing.id}
            semester={finalizing}
            onSubmit={handleFinalize}
            onCancel={() => setFinalizing(null)}
            saving={saving}
          />

        )}

      </Modal>

      {/* ACTIVATE MODAL */}

      <Modal
        open={Boolean(activating)}
        onClose={() => setActivating(null)}
        busy={saving}
        title="Activate Semester"
      >

        <div className="space-y-4">

          <p className="text-sm text-text-secondary">
            Set Semester {activating?.number} as your
            current active academic semester?
          </p>

          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3">

            <Button
              variant="outline"
              disabled={saving}
              onClick={() => setActivating(null)}
            >
              Cancel
            </Button>

            <Button
              disabled={saving}
              onClick={handleActivate}
            >
              {saving ? "Activating..." : "Activate"}
            </Button>

          </div>

        </div>

      </Modal>

      {/* DELETE CONFIRMATION */}

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={saving}
        error={deleteError}
        title="Delete Semester"
        message={`Are you sure you want to delete Semester ${deleting?.number ?? ""}?`}
      />

    </div>
  );
}

export default Semesters;
