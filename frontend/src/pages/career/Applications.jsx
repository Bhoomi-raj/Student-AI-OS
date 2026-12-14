
import { useState, useMemo } from "react";

import {
  Plus,
  List,
  Columns3,
  BriefcaseBusiness,
} from "lucide-react";

import useCareer from "../../hooks/useCareer";

import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import EmptyState from "../../components/ui/EmptyState";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

import ApplicationStats from "../../components/career/ApplicationStats";
import ApplicationForm from "../../components/career/ApplicationForm";
import ApplicationCard from "../../components/career/ApplicationCard";
import ApplicationFilters from "../../components/career/ApplicationFilters";
import ApplicationPipeline from "../../components/career/ApplicationPipeline";
import ApplicationKanban from "../../components/career/ApplicationKanban";

import {
  getApplicationStatistics,
  filterApplications,
  sortApplications,
} from "../../utils/applicationUtils";

const initialFilters = {
  search: "",
  status: "all",
  type: "all",
  workMode: "all",
};

function Applications() {
  const {
    data,
    saving,
    addApplication,
    editApplication,
    changeApplicationStatus,
    removeApplication,
  } = useCareer();

  const applications = data?.applications || [];

  const [filters, setFilters] = useState(initialFilters);

  const [view, setView] = useState("list");

  const [formOpen, setFormOpen] = useState(false);

  const [selectedApplication, setSelectedApplication] =
    useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const [deleteError, setDeleteError] = useState("");

  const [error, setError] = useState("");

  const statistics = useMemo(
    () => getApplicationStatistics(applications),
    [applications]
  );

  const visibleApplications = useMemo(
    () =>
      sortApplications(
        filterApplications(applications, filters)
      ),
    [applications, filters]
  );

  function openAddForm() {
    setSelectedApplication(null);
    setFormOpen(true);
  }

  function openEditForm(application) {
    setSelectedApplication(application);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setSelectedApplication(null);
  }

  async function handleSubmit(payload) {
    if (selectedApplication) {
      await editApplication(
        selectedApplication.id,
        payload
      );
    } else {
      await addApplication(payload);
    }

    closeForm();
  }

  async function handleStatusChange(id, status) {
    setError("");

    try {
      await changeApplicationStatus(id, status);
    } catch (error) {
      setError(error.message);
    }
  }

  function openDeleteDialog(application) {
    setDeleteError("");
    setDeleteTarget(application);
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    setDeleteError("");

    try {
      await removeApplication(deleteTarget.id);
      setDeleteTarget(null);
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  const cardActions = {
    onEdit: openEditForm,
    onDelete: openDeleteDialog,
    onStatusChange: handleStatusChange,
    saving,
  };

  return (
    <div className="space-y-6 min-w-0">

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h2 className="text-xl font-bold">
            Application Tracker
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Manage your internship and job opportunities.
          </p>
        </div>

        <Button
          icon={Plus}
          onClick={openAddForm}
          disabled={saving}
        >
          Add Application
        </Button>

      </div>

      {/* STATISTICS */}

      <ApplicationStats statistics={statistics} />

      {/* PIPELINE */}

      <ApplicationPipeline
        pipeline={statistics.pipeline}
      />

      {/* FILTERS */}

      <ApplicationFilters
        filters={filters}
        onChange={setFilters}
      />

      {/* VIEW SWITCHER */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div>
          <h3 className="font-semibold">
            Your Applications
          </h3>

          <p className="text-xs text-text-secondary mt-1">
            Showing {visibleApplications.length} of {applications.length}
          </p>
        </div>

        <div className="flex gap-2">

          <Button
            variant={
              view === "list" ? "primary" : "outline"
            }
            icon={List}
            size="sm"
            onClick={() => setView("list")}
          >
            List
          </Button>

          <Button
            variant={
              view === "kanban" ? "primary" : "outline"
            }
            icon={Columns3}
            size="sm"
            onClick={() => setView("kanban")}
          >
            Kanban
          </Button>

        </div>

      </div>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      {/* APPLICATIONS */}

      {!visibleApplications.length ? (
        <EmptyState
          icon={BriefcaseBusiness}
          title={
            applications.length
              ? "No matching applications"
              : "No applications yet"
          }
          description={
            applications.length
              ? "Try changing your filters."
              : "Start tracking your internship opportunities."
          }
          actionLabel={
            applications.length
              ? "Clear Filters"
              : "Add Application"
          }
          onAction={
            applications.length
              ? () => setFilters(initialFilters)
              : openAddForm
          }
        />
      ) : view === "kanban" ? (
        <ApplicationKanban
          applications={visibleApplications}
          {...cardActions}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">

          {visibleApplications.map((application) => (
            <ApplicationCard
              key={application.id}
              application={application}
              {...cardActions}
            />
          ))}

        </div>
      )}

      {/* ADD / EDIT MODAL */}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={
          selectedApplication
            ? "Edit Application"
            : "Add Application"
        }
        busy={saving}
      >

        {formOpen && (
          <ApplicationForm
            key={selectedApplication?.id ?? "new"}
            application={selectedApplication}
            onSubmit={handleSubmit}
            onCancel={closeForm}
            saving={saving}
          />
        )}

      </Modal>

      {/* DELETE CONFIRMATION */}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Application"
        message={`Delete your application for ${deleteTarget?.role || ""} at ${deleteTarget?.company || ""}?`}
        onClose={() => {
          if (!saving) setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
        loading={saving}
        error={deleteError}
      />

    </div>
  );
}

export default Applications;
