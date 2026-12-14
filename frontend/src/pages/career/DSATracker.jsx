
import { useState, useMemo } from "react";
import { Plus } from "lucide-react";

import useCareer from "../../hooks/useCareer";

import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Input from "../../components/ui/Input";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

import DSAStats from "../../components/career/DSAStats";
import DSATarget from "../../components/career/DSATarget";
import DSATopicMastery from "../../components/career/DSATopicMastery";
import DSAProblemForm from "../../components/career/DSAProblemForm";
import DSAProblemTable from "../../components/career/DSAProblemTable";
import DSAFilters from "../../components/career/DSAFilters";
import DSAActivity from "../../components/career/DSAActivity";
import DSAOverview from "../../components/career/DSAOverview";

import {
  getDSATrackerStatistics,
  getTopicStatistics,
  filterDSAProblems,
  sortDSAProblems,
} from "../../utils/dsaUtils";

const initialFilters = {
  search: "",
  platform: "all",
  difficulty: "all",
  topic: "all",
  status: "all",
  bookmarked: false,
  revision: false,
};

function DSATracker() {
  const {
    data,
    saving,
    addProblem,
    editProblem,
    removeProblem,
    bookmarkProblem,
    reviseProblem,
    saveDSATarget,
    saveTopicProgress,
  } = useCareer();

  const dsa = data.dsa;

  const target = data.settings.targetDSAProblems;

  const [filters, setFilters] = useState(initialFilters);

  const [formOpen, setFormOpen] = useState(false);
  const [selectedProblem, setSelectedProblem] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const [targetOpen, setTargetOpen] = useState(false);
  const [targetValue, setTargetValue] = useState(target);

  const [selectedTopic, setSelectedTopic] = useState(null);
  const [topicProgress, setTopicProgress] = useState(0);

  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");

  const statistics = useMemo(
    () => getDSATrackerStatistics(dsa),
    [dsa]
  );

  const topics = useMemo(
    () => getTopicStatistics(dsa),
    [dsa]
  );

  const visibleProblems = useMemo(
    () =>
      sortDSAProblems(
        filterDSAProblems(dsa.problems, filters)
      ),
    [dsa.problems, filters]
  );

  function openAddForm() {
    setSelectedProblem(null);
    setFormOpen(true);
  }

  function openEditForm(problem) {
    setSelectedProblem(problem);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setSelectedProblem(null);
  }

  async function handleSubmit(payload) {
    if (selectedProblem) {
      await editProblem(selectedProblem.id, payload);
    } else {
      await addProblem(payload);
    }

    closeForm();
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    setDeleteError("");

    try {
      await removeProblem(deleteTarget.id);
      setDeleteTarget(null);
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  async function handleQuickAction(operation) {
    setError("");

    try {
      await operation();
    } catch (error) {
      setError(error.message);
    }
  }

  function openTargetForm() {
    setTargetValue(target);
    setModalError("");
    setTargetOpen(true);
  }

  async function handleTargetSubmit(event) {
    event.preventDefault();

    setModalError("");

    try {
      await saveDSATarget(targetValue);
      setTargetOpen(false);
    } catch (error) {
      setModalError(error.message);
    }
  }

  function openTopicForm(topic) {
    setSelectedTopic(topic);
    setTopicProgress(topic.progress);
    setModalError("");
  }

  async function handleTopicSubmit(event) {
    event.preventDefault();

    if (!selectedTopic) return;

    setModalError("");

    try {
      await saveTopicProgress(
        selectedTopic.id,
        topicProgress
      );

      setSelectedTopic(null);
    } catch (error) {
      setModalError(error.message);
    }
  }

  return (
    <div className="space-y-6 min-w-0">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h2 className="text-xl font-bold">
            DSA Progress Tracker
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Track your coding interview preparation.
          </p>
        </div>

        <Button
          icon={Plus}
          onClick={openAddForm}
          disabled={saving}
        >
          Log Problem
        </Button>

      </div>

      {/* TARGET AND STATISTICS */}

      <DSATarget
        solved={statistics.total}
        target={target}
        onEdit={openTargetForm}
        saving={saving}
      />

      <DSAStats statistics={statistics} />

      {/* ACTIVITY AND DISTRIBUTION */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        <DSAActivity
          activity={statistics.activity}
          streak={statistics.streak}
        />

        <DSAOverview
          statistics={statistics}
          target={target}
        />

      </div>

      {/* TOPIC MASTERY */}

      <DSATopicMastery
        topics={topics}
        onEdit={openTopicForm}
        saving={saving}
      />

      {/* PROBLEM HISTORY */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <h3 className="font-semibold text-lg">
          Problem History
        </h3>

        <span className="text-sm text-text-secondary">
          Showing {visibleProblems.length} of {dsa.problems.length}
        </span>

      </div>

      <DSAFilters
        filters={filters}
        onChange={setFilters}
      />

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <DSAProblemTable
        problems={visibleProblems}
        onEdit={openEditForm}
        onDelete={(problem) => {
          setDeleteError("");
          setDeleteTarget(problem);
        }}
        onBookmark={(id) =>
          handleQuickAction(() => bookmarkProblem(id))
        }
        onRevision={(id) =>
          handleQuickAction(() => reviseProblem(id))
        }
        saving={saving}
      />

      {/* ADD / EDIT PROBLEM */}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={selectedProblem ? "Edit Problem" : "Log Problem"}
        busy={saving}
      >

        {formOpen && (
          <DSAProblemForm
            key={selectedProblem?.id ?? "new"}
            problem={selectedProblem}
            onSubmit={handleSubmit}
            onCancel={closeForm}
            saving={saving}
          />
        )}

      </Modal>

      {/* DELETE PROBLEM */}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Problem"
        message={`Delete "${deleteTarget?.title || ""}" from your history?`}
        onClose={() => {
          if (!saving) setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
        loading={saving}
        error={deleteError}
      />

      {/* EDIT TARGET */}

      <Modal
        open={targetOpen}
        onClose={() => setTargetOpen(false)}
        title="Update DSA Target"
        busy={saving}
      >

        <form
          onSubmit={handleTargetSubmit}
          className="space-y-4"
        >

          <Input
            label="Target Problems"
            type="number"
            min={1}
            max={100000}
            step={1}
            value={targetValue}
            required
            disabled={saving}
            onChange={(event) =>
              setTargetValue(event.target.value)
            }
          />

          {modalError && (
            <p role="alert" className="text-sm text-danger">
              {modalError}
            </p>
          )}

          <Button type="submit" disabled={saving}>
            Save Target
          </Button>

        </form>

      </Modal>

      {/* EDIT TOPIC MASTERY */}

      <Modal
        open={Boolean(selectedTopic)}
        onClose={() => setSelectedTopic(null)}
        title={`Update ${selectedTopic?.name || ""} Mastery`}
        busy={saving}
      >

        <form
          onSubmit={handleTopicSubmit}
          className="space-y-5"
        >

          <div className="flex justify-between text-sm">

            <span>Current Mastery</span>

            <span className="font-semibold text-primary">
              {topicProgress}%
            </span>

          </div>

          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={topicProgress}
            disabled={saving}
            aria-label="Topic mastery percentage"
            onChange={(event) =>
              setTopicProgress(Number(event.target.value))
            }
            className="w-full accent-primary"
          />

          {modalError && (
            <p role="alert" className="text-sm text-danger">
              {modalError}
            </p>
          )}

          <Button type="submit" disabled={saving}>
            Save Progress
          </Button>

        </form>

      </Modal>

    </div>
  );
}

export default DSATracker;
