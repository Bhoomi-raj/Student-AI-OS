
import { useState, useMemo } from "react";

import {
  Map,
  Plus,
  Pause,
  Play,
  CalendarDays,
  Target,
} from "lucide-react";

import useCareer from "../../hooks/useCareer";

import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import EmptyState from "../../components/ui/EmptyState";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

import RoadmapStats from "../../components/career/RoadmapStats";
import RoadmapForm from "../../components/career/RoadmapForm";
import RoadmapCard from "../../components/career/RoadmapCard";
import RoadmapTimeline from "../../components/career/RoadmapTimeline";
import RoadmapSkillGap from "../../components/career/RoadmapSkillGap";
import RoadmapInsights from "../../components/career/RoadmapInsights";

import {
  getRoadmapStatistics,
  getRoadmapProgress,
  getRoadmapStatus,
  getRoadmapDaysRemaining,
  getRoadmapMilestones,
  getRoadmapSkillGaps,
  generateRoadmapInsights,
  getCareerRoleLabel,
} from "../../utils/roadmapUtils";

const emptyArray = [];

function CareerRoadmap() {
  const {
    data,
    saving,
    addRoadmap,
    changeRoadmapStatus,
    editRoadmapMilestone,
    removeRoadmap,
  } = useCareer();

  const roadmaps = data?.roadmaps || emptyArray;
  const skills = data?.skills || emptyArray;

  const [selectedId, setSelectedId] = useState(null);

  const [formOpen, setFormOpen] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const [deleteError, setDeleteError] = useState("");

  const [error, setError] = useState("");

  const selectedRoadmap =
    roadmaps.find(
      (item) => item.id === selectedId
    ) ||
    roadmaps.find(
      (item) => getRoadmapStatus(item) === "active"
    ) ||
    roadmaps[0] ||
    null;

  const statistics = useMemo(
    () => getRoadmapStatistics(roadmaps),
    [roadmaps]
  );

  const gaps = useMemo(
    () => selectedRoadmap
      ? getRoadmapSkillGaps(
          selectedRoadmap.role,
          skills
        )
      : [],
    [selectedRoadmap, skills]
  );

  const insights = useMemo(
    () => generateRoadmapInsights(
      selectedRoadmap,
      skills
    ),
    [selectedRoadmap, skills]
  );

  const progress = selectedRoadmap
    ? getRoadmapProgress(selectedRoadmap)
    : 0;

  const status = selectedRoadmap
    ? getRoadmapStatus(selectedRoadmap)
    : null;

  const daysRemaining = selectedRoadmap
    ? getRoadmapDaysRemaining(selectedRoadmap)
    : null;

  const milestones = selectedRoadmap
    ? getRoadmapMilestones(selectedRoadmap)
    : [];

  const completedMilestones = milestones.filter(
    (item) => item.status === "completed"
  ).length;

  async function handleCreate(payload) {
    const roadmap = await addRoadmap(payload);

    setSelectedId(roadmap.id);
    setFormOpen(false);
  }

  async function handleMilestoneUpdate(
    milestoneId,
    payload
  ) {
    if (!selectedRoadmap) return;

    setError("");

    try {
      await editRoadmapMilestone(
        selectedRoadmap.id,
        milestoneId,
        payload
      );
    } catch (error) {
      setError(
        error.message || "Unable to update milestone"
      );
    }
  }

  async function handleStatusChange() {
    if (!selectedRoadmap) return;

    setError("");

    try {
      await changeRoadmapStatus(
        selectedRoadmap.id,
        status === "paused" ? "active" : "paused"
      );
    } catch (error) {
      setError(error.message);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    setDeleteError("");

    try {
      await removeRoadmap(deleteTarget.id);

      if (selectedId === deleteTarget.id) {
        setSelectedId(null);
      }

      setDeleteTarget(null);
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
            Career Roadmap
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Build a structured path towards your career goals.
          </p>

        </div>

        <Button
          icon={Plus}
          disabled={saving}
          onClick={() => setFormOpen(true)}
        >
          Create Roadmap
        </Button>

      </div>

      {/* STATISTICS */}

      <RoadmapStats statistics={statistics} />

      {/* EMPTY STATE */}

      {!roadmaps.length && (
        <EmptyState
          icon={Map}
          title="Start your career journey"
          description="Create a personalized learning roadmap based on your target career role."
          actionLabel="Create Your First Roadmap"
          onAction={() => setFormOpen(true)}
        />
      )}

      {/* ROADMAP COLLECTION */}

      {roadmaps.length > 0 && (
        <section className="space-y-4">

          <h3 className="text-lg font-semibold">
            Your Roadmaps
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">

            {roadmaps.map((roadmap) => (
              <RoadmapCard
                key={roadmap.id}
                roadmap={roadmap}
                selected={
                  selectedRoadmap?.id === roadmap.id
                }
                saving={saving}
                onSelect={(id) => {
                  setSelectedId(id);
                  setError("");
                }}
                onDelete={(item) => {
                  setDeleteTarget(item);
                  setDeleteError("");
                }}
              />
            ))}

          </div>

        </section>
      )}

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      {/* SELECTED ROADMAP */}

      {selectedRoadmap && (
        <>

          <div className="rounded-2xl p-5 sm:p-7 text-white bg-gradient-to-r from-sidebar via-sidebar-active to-primary">

            <div className="flex flex-wrap items-start justify-between gap-4">

              <div>

                <p className="text-xs text-blue-200 uppercase tracking-wider">
                  Selected Career Roadmap
                </p>

                <h2 className="text-2xl font-bold text-white mt-2">
                  {selectedRoadmap.title}
                </h2>

                <p className="text-sm text-blue-100 mt-2">
                  {getCareerRoleLabel(
                    selectedRoadmap.role
                  )}
                </p>

              </div>

              {status !== "completed" && (
                <Button
                  variant="white"
                  icon={status === "paused" ? Play : Pause}
                  disabled={saving}
                  onClick={handleStatusChange}
                >
                  {status === "paused"
                    ? "Resume Roadmap"
                    : "Pause Roadmap"}
                </Button>
              )}

            </div>

            <div className="mt-6 space-y-2">

              <div className="flex justify-between text-sm">

                <span>Overall Progress</span>

                <span className="font-bold">
                  {progress}%
                </span>

              </div>

              <div className="h-2.5 bg-white/20 rounded-full">

                <div
                  className="h-full bg-white rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />

              </div>

            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">

              <div>

                <Target size={18} />

                <p className="text-xl font-bold mt-2">
                  {completedMilestones}/{milestones.length}
                </p>

                <p className="text-xs text-blue-200">
                  Milestones
                </p>

              </div>

              <div>

                <Map size={18} />

                <p className="text-xl font-bold mt-2">
                  {selectedRoadmap.phases.length}
                </p>

                <p className="text-xs text-blue-200">
                  Learning phases
                </p>

              </div>

              <div>

                <CalendarDays size={18} />

                <p className="text-xl font-bold mt-2">
                  {status === "completed"
                    ? "Done"
                    : daysRemaining < 0
                    ? `${Math.abs(daysRemaining)}d`
                    : daysRemaining}
                </p>

                <p className="text-xs text-blue-200">
                  {status === "completed"
                    ? "Completed"
                    : daysRemaining < 0
                    ? "Days overdue"
                    : "Days remaining"}
                </p>

              </div>

              <div>

                <Target size={18} />

                <p className="text-xl font-bold mt-2">
                  {selectedRoadmap.dailyHours}h
                </p>

                <p className="text-xs text-blue-200">
                  Daily study target
                </p>

              </div>

            </div>

          </div>

          {/* TIMELINE AND INSIGHTS */}

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">

            <div className="xl:col-span-2 min-w-0">

              <RoadmapTimeline
                key={selectedRoadmap.id}
                roadmap={selectedRoadmap}
                saving={saving}
                onUpdate={handleMilestoneUpdate}
              />

            </div>

            <div className="space-y-5 min-w-0">

              <RoadmapSkillGap gaps={gaps} />

              <RoadmapInsights insights={insights} />

            </div>

          </div>

        </>
      )}

      {/* CREATE ROADMAP MODAL */}

      <Modal
        open={formOpen}
        title="Create Career Roadmap"
        description="Choose your career goal and learning timeline."
        busy={saving}
        onClose={() => setFormOpen(false)}
      >

        {formOpen && (
          <RoadmapForm
            saving={saving}
            onSubmit={handleCreate}
            onCancel={() => setFormOpen(false)}
          />
        )}

      </Modal>

      {/* DELETE CONFIRMATION */}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Career Roadmap"
        message="This will delete the roadmap and all its milestone progress."
        loading={saving}
        error={deleteError}
        onClose={() => {
          if (!saving) setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
      />

    </div>
  );
}

export default CareerRoadmap;
