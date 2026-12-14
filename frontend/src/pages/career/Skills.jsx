
import { useState, useMemo } from "react";

import { Plus, Layers } from "lucide-react";

import useCareer from "../../hooks/useCareer";

import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";

import SkillStats from "../../components/career/SkillStats";
import SkillForm from "../../components/career/SkillForm";
import SkillCard from "../../components/career/SkillCard";
import SkillFilters from "../../components/career/SkillFilters";
import SkillGapAnalysis from "../../components/career/SkillGapAnalysis";
import SkillDistribution from "../../components/career/SkillDistribution";

import {
  getSkillManagementStatistics,
  filterSkills,
  sortSkills,
} from "../../utils/skillUtils";

function Skills() {
  const {
    data,
    saving,
    addSkill,
    editSkill,
    removeSkill,
  } = useCareer();

  const skills = data?.skills || [];

  const [formOpen, setFormOpen] = useState(false);

  const [selectedSkill, setSelectedSkill] =
    useState(null);

  const [deleteTarget, setDeleteTarget] =
    useState(null);

  const [deleteError, setDeleteError] =
    useState("");

  const [sortBy, setSortBy] = useState("gap");

  const [filters, setFilters] = useState({
    search: "",
    category: "all",
    level: "all",
  });

  const statistics = useMemo(
    () => getSkillManagementStatistics(skills),
    [skills]
  );

  const visibleSkills = useMemo(
    () =>
      sortSkills(
        filterSkills(skills, filters),
        sortBy
      ),
    [skills, filters, sortBy]
  );

  function openAddForm() {
    setSelectedSkill(null);
    setFormOpen(true);
  }

  function openEditForm(skill) {
    setSelectedSkill(skill);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setSelectedSkill(null);
  }

  async function handleSubmit(payload) {
    if (selectedSkill) {
      await editSkill(
        selectedSkill.id,
        payload
      );
    } else {
      await addSkill(payload);
    }

    closeForm();
  }

  function openDeleteDialog(skill) {
    setDeleteError("");
    setDeleteTarget(skill);
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    setDeleteError("");

    try {
      await removeSkill(deleteTarget.id);

      setDeleteTarget(null);
    } catch (error) {
      setDeleteError(
        error.message || "Unable to delete skill"
      );
    }
  }

  return (
    <div className="space-y-6 min-w-0">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h2 className="text-xl font-bold">
            Skill Management
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Track your technical skills and learning progress.
          </p>
        </div>

        <Button
          icon={Plus}
          onClick={openAddForm}
          disabled={saving}
        >
          Add Skill
        </Button>

      </div>

      {/* STATISTICS */}

      <SkillStats statistics={statistics} />

      {/* SEARCH AND FILTERS */}

      <SkillFilters
        filters={filters}
        onChange={setFilters}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      {/* SKILL CARDS */}

      <div className="flex justify-between items-center">

        <h3 className="font-semibold">
          Your Skills
        </h3>

        <span className="text-sm text-text-secondary">
          Showing {visibleSkills.length} of {skills.length}
        </span>

      </div>

      {!visibleSkills.length ? (
        <EmptyState
          icon={Layers}
          title={
            skills.length
              ? "No matching skills"
              : "No skills added"
          }
          description={
            skills.length
              ? "Try changing your search or filters."
              : "Start building your technical skill profile."
          }
          actionLabel={
            skills.length
              ? "Clear Filters"
              : "Add Skill"
          }
          onAction={
            skills.length
              ? () =>
                  setFilters({
                    search: "",
                    category: "all",
                    level: "all",
                  })
              : openAddForm
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">

          {visibleSkills.map((skill) => (
            <SkillCard
              key={skill.id}
              skill={skill}
              onEdit={openEditForm}
              onDelete={openDeleteDialog}
              saving={saving}
            />
          ))}

        </div>
      )}

      {/* ANALYTICS */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        <SkillGapAnalysis skills={skills} />

        <SkillDistribution skills={skills} />

      </div>

      {/* ADD / EDIT MODAL */}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={
          selectedSkill
            ? "Edit Skill"
            : "Add New Skill"
        }
        description="Manage your technical proficiency and learning targets."
        busy={saving}
      >

        {formOpen && (
          <SkillForm
            key={selectedSkill?.id ?? "new"}
            skill={selectedSkill}
            onSubmit={handleSubmit}
            onCancel={closeForm}
            saving={saving}
          />
        )}

      </Modal>

      {/* DELETE CONFIRMATION */}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Skill"
        message={`Are you sure you want to delete "${deleteTarget?.name || ""}"?`}
        onClose={() => {
          if (!saving) {
            setDeleteTarget(null);
          }
        }}
        onConfirm={handleDelete}
        loading={saving}
        error={deleteError}
      />

    </div>
  );
}

export default Skills;
