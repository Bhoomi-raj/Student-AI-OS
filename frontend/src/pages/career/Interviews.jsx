
import { useState, useMemo } from "react";

import {
  MessagesSquare,
  BookOpen,
  History,
  Play,
} from "lucide-react";

import useCareer from "../../hooks/useCareer";

import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import EmptyState from "../../components/ui/EmptyState";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

import InterviewStats from "../../components/career/InterviewStats";
import InterviewQuestionCard from "../../components/career/InterviewQuestionCard";
import InterviewFilters from "../../components/career/InterviewFilters";
import InterviewTopicProgress from "../../components/career/InterviewTopicProgress";
import MockInterviewForm from "../../components/career/MockInterviewForm";
import MockInterviewSession from "../../components/career/MockInterviewSession";
import InterviewHistory from "../../components/career/InterviewHistory";
import InterviewInsights from "../../components/career/InterviewInsights";

import {
  getInterviewStatistics,
  getInterviewTopicProgress,
  filterInterviewQuestions,
  generateInterviewInsights,
} from "../../utils/interviewUtils";

const initialFilters = {
  search: "",
  category: "all",
  difficulty: "all",
  status: "all",
  bookmarked: false,
};

const emptyArray = [];

function Interviews() {
  const {
    data,
    saving,
    changeQuestionStatus,
    toggleQuestionBookmark,
    saveQuestionNotes,
    addMockInterview,
    removeMockInterview,
  } = useCareer();

  const questions =
    data?.interviewQuestions || emptyArray;

  const interviews =
    data?.interviews || emptyArray;

  const [activeTab, setActiveTab] = useState("questions");

  const [filters, setFilters] = useState(initialFilters);

  const [setupOpen, setSetupOpen] = useState(false);

  const [session, setSession] = useState(null);

  const [result, setResult] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const [deleteError, setDeleteError] = useState("");

  const [error, setError] = useState("");

  const statistics = useMemo(
    () => getInterviewStatistics(questions, interviews),
    [questions, interviews]
  );

  const topics = useMemo(
    () => getInterviewTopicProgress(
      questions,
      interviews
    ),
    [questions, interviews]
  );

  const insights = useMemo(
    () => generateInterviewInsights(
      questions,
      interviews
    ),
    [questions, interviews]
  );

  const visibleQuestions = useMemo(
    () => filterInterviewQuestions(
      questions,
      filters
    ),
    [questions, filters]
  );

  async function handleAction(operation) {
    setError("");

    try {
      await operation();
    } catch (error) {
      setError(error.message || "Operation failed");
    }
  }

  function handleStart(settings) {
    setSetupOpen(false);
    setResult(null);
    setSession(settings);
  }

  async function handleComplete(payload) {
    const completed = await addMockInterview(payload);

    setResult(completed);
    setSession(null);
    setActiveTab("history");
  }

  function handleCancelSession() {
    if (
      window.confirm(
        "End this mock interview? Unsaved answers will be lost."
      )
    ) {
      setSession(null);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    setDeleteError("");

    try {
      await removeMockInterview(deleteTarget.id);
      setDeleteTarget(null);
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  if (session) {
    return (
      <MockInterviewSession
        key={session.startedAt}
        session={session}
        saving={saving}
        onComplete={handleComplete}
        onCancel={handleCancelSession}
      />
    );
  }

  return (
    <div className="space-y-6 min-w-0">

      {/* HEADER */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h2 className="text-xl font-bold">
            Interview Preparation
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Practice technical and behavioral interviews.
          </p>

        </div>

        <Button
          icon={Play}
          disabled={saving || !questions.length}
          onClick={() => setSetupOpen(true)}
        >
          Start Mock Interview
        </Button>

      </div>

      {/* STATISTICS */}

      <InterviewStats statistics={statistics} />

      {/* MOCK INTERVIEW RESULT */}

      {result && (
        <Card className="space-y-3">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <div>

              <h3 className="font-bold text-success">
                Mock Interview Completed
              </h3>

              <p className="text-sm text-text-secondary">
                {result.questionCount} questions answered
              </p>

            </div>

            <p className="text-3xl font-bold text-primary">
              {result.score}%
            </p>

          </div>

          <p className="text-sm text-text-secondary">
            Your self-assessment result has been saved
            to interview history.
          </p>

          <Button
            size="sm"
            variant="outline"
            onClick={() => setResult(null)}
          >
            Dismiss
          </Button>

        </Card>
      )}

      {/* PROGRESS AND INSIGHTS */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        <InterviewTopicProgress topics={topics} />

        <InterviewInsights insights={insights} />

      </div>

      {/* TABS */}

      <div className="flex flex-wrap gap-2">

        <Button
          icon={BookOpen}
          variant={
            activeTab === "questions"
              ? "primary"
              : "outline"
          }
          onClick={() => setActiveTab("questions")}
        >
          Question Bank
        </Button>

        <Button
          icon={History}
          variant={
            activeTab === "history"
              ? "primary"
              : "outline"
          }
          onClick={() => setActiveTab("history")}
        >
          Interview History
        </Button>

      </div>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      {/* QUESTION BANK */}

      {activeTab === "questions" && (
        <>

          <InterviewFilters
            filters={filters}
            onChange={setFilters}
          />

          <p className="text-sm text-text-secondary">
            Showing {visibleQuestions.length} of {
              questions.length
            } questions
          </p>

          {!visibleQuestions.length ? (
            <EmptyState
              icon={BookOpen}
              title="No matching questions"
              description="Try changing your filters."
              actionLabel="Clear Filters"
              onAction={() =>
                setFilters(initialFilters)
              }
            />
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">

              {visibleQuestions.map((question) => (
                <InterviewQuestionCard
                  key={question.id}
                  question={question}
                  saving={saving}
                  onStatusChange={(id, status) =>
                    handleAction(() =>
                      changeQuestionStatus(id, status)
                    )
                  }
                  onBookmark={(id) =>
                    handleAction(() =>
                      toggleQuestionBookmark(id)
                    )
                  }
                  onSaveNotes={(id, notes) =>
                    handleAction(() =>
                      saveQuestionNotes(id, notes)
                    )
                  }
                />
              ))}

            </div>
          )}

        </>
      )}

      {/* INTERVIEW HISTORY */}

      {activeTab === "history" && (
        <InterviewHistory
          interviews={interviews}
          saving={saving}
          onDelete={(interview) => {
            setDeleteError("");
            setDeleteTarget(interview);
          }}
        />
      )}

      {/* MOCK INTERVIEW BANNER */}

      <div className="rounded-2xl p-6 text-white bg-gradient-to-r from-sidebar via-sidebar-active to-primary">

        <MessagesSquare
          size={30}
          className="mb-3"
        />

        <h3 className="text-xl font-bold text-white">
          Ready for your next interview?
        </h3>

        <p className="text-sm text-blue-100 mt-2 mb-4">
          Practice consistently and identify your weak topics.
        </p>

        <Button
          variant="white"
          icon={Play}
          disabled={saving || !questions.length}
          onClick={() => setSetupOpen(true)}
        >
          Start Practice Session
        </Button>

      </div>

      {/* MOCK INTERVIEW SETUP */}

      <Modal
        open={setupOpen}
        title="Configure Mock Interview"
        onClose={() => setSetupOpen(false)}
      >

        {setupOpen && (
          <MockInterviewForm
            questions={questions}
            onStart={handleStart}
            onCancel={() => setSetupOpen(false)}
          />
        )}

      </Modal>

      {/* DELETE INTERVIEW */}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Interview"
        message="Delete this mock interview and its results?"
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

export default Interviews;
