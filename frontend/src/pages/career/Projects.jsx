
import { useState, useMemo } from "react";
import { Plus, FolderCode } from "lucide-react";

import useCareer from "../../hooks/useCareer";

import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";

import ProjectStats from "../../components/career/ProjectStats";
import ProjectForm from "../../components/career/ProjectForm";
import ProjectCard from "../../components/career/ProjectCard";
import ProjectFilters from "../../components/career/ProjectFilters";
import ProjectMilestones from "../../components/career/ProjectMilestones";
import PortfolioReadiness from "../../components/career/PortfolioReadiness";

import {
  getPortfolioStatistics,
  filterProjects,
  sortProjects,
} from "../../utils/projectUtils";

const initialFilters = {
  search: "",
  category: "all",
  status: "all",
  featured: false,
};

function Projects() {
  const {
    data,
    saving,
    addProject,
    editProject,
    removeProject,
    featureProject,
    addMilestone,
    changeMilestoneStatus,
    removeMilestone,
  } = useCareer();

  const projects = data?.projects || [];

  const [filters, setFilters] = useState(initialFilters);
  const [sortBy, setSortBy] = useState("recent");

  const [formOpen, setFormOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const [milestoneProjectId, setMilestoneProjectId] =
    useState(null);

  const [error, setError] = useState("");

  const statistics = useMemo(
    () => getPortfolioStatistics(projects),
    [projects]
  );

  const visibleProjects = useMemo(
    () => sortProjects(
      filterProjects(projects, filters),
      sortBy
    ),
    [projects, filters, sortBy]
  );

  const milestoneProject = projects.find(
    (project) => project.id === milestoneProjectId
  );

  function openAddForm() {
    setSelectedProject(null);
    setFormOpen(true);
  }

  function openEditForm(project) {
    setSelectedProject(project);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setSelectedProject(null);
  }

  async function handleSubmit(payload) {
    if (selectedProject) {
      await editProject(
        selectedProject.id,
        payload
      );
    } else {
      await addProject(payload);
    }

    closeForm();
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    setDeleteError("");

    try {
      await removeProject(deleteTarget.id);
      setDeleteTarget(null);
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  async function handleFeature(projectId) {
    setError("");

    try {
      await featureProject(projectId);
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <div className="space-y-6 min-w-0">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">
            Project Portfolio
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Manage and showcase your technical projects.
          </p>
        </div>

        <Button
          icon={Plus}
          onClick={openAddForm}
          disabled={saving}
        >
          Add Project
        </Button>
      </div>

      {/* STATISTICS */}

      <ProjectStats statistics={statistics} />

      {/* FILTERS */}

      <ProjectFilters
        filters={filters}
        onChange={setFilters}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      {/* PROJECT GRID */}

      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold">
          Your Projects
        </h3>

        <span className="text-sm text-text-secondary">
          Showing {visibleProjects.length} of {projects.length}
        </span>
      </div>

      {!visibleProjects.length ? (
        <EmptyState
          icon={FolderCode}
          title={
            projects.length
              ? "No matching projects"
              : "No projects added"
          }
          description={
            projects.length
              ? "Try changing your search or filters."
              : "Start building your technical portfolio."
          }
          actionLabel={
            projects.length
              ? "Clear Filters"
              : "Add Project"
          }
          onAction={
            projects.length
              ? () => setFilters(initialFilters)
              : openAddForm
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">

          {visibleProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              saving={saving}
              onEdit={openEditForm}
              onFeature={handleFeature}
              onDelete={(project) => {
                setDeleteError("");
                setDeleteTarget(project);
              }}
              onMilestones={(project) =>
                setMilestoneProjectId(project.id)
              }
            />
          ))}

        </div>
      )}

      {/* PORTFOLIO ANALYSIS */}

      <PortfolioReadiness projects={projects} />

      {/* ADD / EDIT PROJECT */}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={
          selectedProject
            ? "Edit Project"
            : "Add New Project"
        }
        description="Manage your project details and technology stack."
        busy={saving}
      >

        {formOpen && (
          <ProjectForm
            key={selectedProject?.id ?? "new"}
            project={selectedProject}
            onSubmit={handleSubmit}
            onCancel={closeForm}
            saving={saving}
          />
        )}

      </Modal>

      {/* DELETE CONFIRMATION */}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        message={`Delete "${deleteTarget?.title || ""}" and all its milestones?`}
        onClose={() => {
          if (!saving) setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
        loading={saving}
        error={deleteError}
      />

      {/* MILESTONE MANAGEMENT */}

      <Modal
        open={Boolean(milestoneProject)}
        onClose={() => setMilestoneProjectId(null)}
        title={`${milestoneProject?.title || ""} — Milestones`}
        description="Track individual development milestones."
        busy={saving}
      >

        {milestoneProject && (
          <ProjectMilestones
            key={milestoneProject.id}
            project={milestoneProject}
            onAdd={addMilestone}
            onToggle={changeMilestoneStatus}
            onDelete={removeMilestone}
            saving={saving}
          />
        )}

      </Modal>

    </div>
  );
}

export default Projects;
