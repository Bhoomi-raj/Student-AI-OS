
import { useState } from "react";

import {
  Sparkles,
  Save,
  CalendarDays,
  CircleCheck,
} from "lucide-react";

import useProductivity from "../../hooks/useProductivity";

import {
  getSemesters,
  getAcademicData,
} from "../../services/academicService";

import {
  generateStudyPlan,
} from "../../services/studyPlannerService";

import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

import PlannerForm from "../../components/productivity/PlannerForm";
import PlannerStats from "../../components/productivity/PlannerStats";
import PlanTimeline from "../../components/productivity/PlanTimeline";
import SavedPlans from "../../components/productivity/SavedPlans";

function StudyPlanner() {
  const {
    data,
    saving,
    addStudyPlan,
    changeStudyPlanBlock,
    removeStudyPlan,
  } = useProductivity();

  const [draft, setDraft] = useState(null);

  const [selectedId, setSelectedId] =
    useState(null);

  const [generating, setGenerating] =
    useState(false);

  const [deleting, setDeleting] =
    useState(null);

  const [deleteError, setDeleteError] =
    useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [warning, setWarning] = useState("");

  const plans = data.studyPlans || [];

  const selectedPlan = plans.find(
    (plan) => plan.id === selectedId
  );

  const displayedPlan = draft || selectedPlan;

  async function handleGenerate(settings) {
    setGenerating(true);
    setError("");
    setSuccess("");
    setWarning("");

    try {
      let academic = {};

      const needsAcademicData =
        settings.includeExams ||
        settings.includeAssignments ||
        settings.includeRevision;

      if (needsAcademicData) {
        try {
          const semesters = await getSemesters();

          const activeSemester = semesters.find(
            (semester) =>
              semester.status === "active" ||
              semester.isActive === true
          );

          if (activeSemester) {
            academic = await getAcademicData(
              activeSemester.id
            );
          } else {
            setWarning(
              "No active semester found. Academic activities were excluded."
            );
          }
        } catch {
          setWarning(
            "Academic data could not be loaded. The plan uses available productivity tasks only."
          );
        }
      }

      const generated = generateStudyPlan(
        data,
        academic,
        settings
      );

      setDraft(generated);
      setSelectedId(null);

      if (!generated.blocks.length) {
        setWarning(
          "No eligible activities were available for this plan."
        );
      } else {
        setSuccess(
          "Study plan generated successfully"
        );
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setGenerating(false);
    }
  }

  async function handleSave() {
    if (!draft) return;

    setError("");
    setSuccess("");

    try {
      const saved = await addStudyPlan(draft);

      setSelectedId(saved.id);
      setDraft(null);

      setSuccess("Study plan saved successfully");
    } catch (error) {
      setError(error.message);
    }
  }

  async function handleToggle(
    blockId,
    completed
  ) {
    if (!selectedPlan) return;

    setError("");
    setSuccess("");

    try {
      await changeStudyPlanBlock(
        selectedPlan.id,
        blockId,
        completed
      );
    } catch (error) {
      setError(error.message);
    }
  }

  async function handleDelete() {
    if (!deleting) return;

    try {
      setDeleteError("");

      await removeStudyPlan(deleting.id);

      if (selectedId === deleting.id) {
        setSelectedId(null);
      }

      setDeleting(null);

      setSuccess("Study plan deleted successfully");
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  function handleSelect(planId) {
    setDraft(null);
    setSelectedId(planId);
    setError("");
    setSuccess("");
    setWarning("");
  }

  return (
    <div className="space-y-6 min-w-0">

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">
            Intelligent Study Planner
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Build a personalized schedule based on your workload.
          </p>
        </div>

        {draft && (
          <Button
            icon={Save}
            disabled={
              saving ||
              generating ||
              !draft.blocks.length
            }
            onClick={handleSave}
          >
            Save Study Plan
          </Button>
        )}
      </div>

      {/* BANNER */}

      <div className="rounded-xl bg-gradient-to-r from-sidebar via-blue-900 to-primary p-6 text-white">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-white/15 p-3">
            <Sparkles size={26} />
          </div>

          <div>
            <h3 className="text-xl font-bold text-white">
              Study smarter, not harder.
            </h3>

            <p className="text-sm text-blue-100 mt-2">
              Generate a priority-based study schedule
              using your tasks, exams, assignments
              and academic performance.
            </p>
          </div>
        </div>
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

      {warning && (
        <div
          role="status"
          className="bg-warning-light text-warning rounded-xl p-4 text-sm"
        >
          {warning}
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

      {displayedPlan && (
        <PlannerStats plan={displayedPlan} />
      )}

      {/* PLANNER WORKSPACE */}

      <div className="grid grid-cols-1 xl:grid-cols-[320px_minmax(0,1fr)] gap-5 items-start">

        <PlannerForm
          onGenerate={handleGenerate}
          generating={generating || saving}
        />

        <div className="min-w-0">
          {displayedPlan ? (
            <div className="space-y-4">
              {draft && (
                <p className="text-sm text-text-secondary">
                  Plan preview. Save it to track completion.
                </p>
              )}

              <PlanTimeline
                plan={displayedPlan}
                saving={saving}
                onToggle={
                  draft ? undefined : handleToggle
                }
              />
            </div>
          ) : (
            <Card>
              <EmptyState
                icon={Sparkles}
                title="Your study plan will appear here"
                description="Configure your preferences and generate a personalized study schedule."
              />
            </Card>
          )}
        </div>
      </div>

      {/* SAVED PLANS */}

      <SavedPlans
        plans={plans}
        selectedId={selectedId}
        saving={saving || generating}
        onSelect={handleSelect}
        onDelete={(plan) => {
          setDeleteError("");
          setDeleting(plan);
        }}
      />

      {/* DELETE CONFIRMATION */}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Study Plan"
        message={`Delete the study plan for ${deleting?.date || ""}?`}
        loading={saving}
        error={deleteError}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
      />

    </div>
  );
}

export default StudyPlanner;
