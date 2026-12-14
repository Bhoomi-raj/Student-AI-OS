
import { useMemo, useState } from "react";

import { Link } from "react-router-dom";

import {
  Brain,
  FileText,
  Lightbulb,
  RefreshCw,
  Copy,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from "lucide-react";

import useAI from "../../hooks/useAI";

import Button from "../ui/Button";
import Select from "../ui/Select";
import Badge from "../ui/Badge";
import ProgressBar from "../ui/ProgressBar";

import {
  summarizeNotes,
  generateQuiz,
  evaluateQuiz,
  getUnifiedIntelligence,
} from "../../services/aiIntelligenceService";

const tabs = [
  "Overview",
  "Notes",
  "Quiz",
  "Recommendations",
];

const summaryOptions = [
  { label: "Short Summary", value: "short" },
  { label: "Medium Summary", value: "medium" },
  { label: "Detailed Summary", value: "detailed" },
];

const quizOptions = [5, 10, 15, 20].map(
  (value) => ({
    label: `${value} Questions`,
    value: String(value),
  })
);

export default function AIIntelligenceDashboard() {
  const {
    studentContext,
    contextSettings,
    contextLoading,
    contextError,
    refreshStudentContext,
    generating,
  } = useAI();

  const [tab, setTab] = useState("Overview");

  const [notes, setNotes] = useState("");

  const [summaryLength, setSummaryLength] =
    useState("medium");

  const [summary, setSummary] = useState(null);

  const [questionCount, setQuestionCount] =
    useState("5");

  const [questions, setQuestions] = useState([]);

  const [answers, setAnswers] = useState({});

  const [quizResult, setQuizResult] = useState(null);

  const [error, setError] = useState("");

  const [copied, setCopied] = useState(false);

  const intelligence = useMemo(() => {
    const enabled = contextSettings?.enabled;

    return getUnifiedIntelligence({
      academic:
        enabled && contextSettings.academic
          ? studentContext?.academic
          : null,

      productivity:
        enabled && contextSettings.productivity
          ? studentContext?.productivity
          : null,

      career:
        enabled && contextSettings.career
          ? studentContext?.career
          : null,
    });
  }, [studentContext, contextSettings]);

  function changeTab(nextTab) {
    setTab(nextTab);
    setError("");
    setCopied(false);
  }

  function updateNotes(value) {
    setNotes(value);
    setSummary(null);
    setQuestions([]);
    setAnswers({});
    setQuizResult(null);
    setError("");
    setCopied(false);
  }

  function handleSummarize() {
    setError("");
    setSummary(null);
    setCopied(false);

    try {
      setSummary(
        summarizeNotes(notes, summaryLength)
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function handleGenerateQuiz() {
    setError("");
    setQuestions([]);
    setAnswers({});
    setQuizResult(null);

    try {
      setQuestions(
        generateQuiz(notes, Number(questionCount))
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function handleAnswer(questionId, option) {
    if (quizResult) return;

    setAnswers((previous) => ({
      ...previous,
      [questionId]: option,
    }));
  }

  function handleSubmitQuiz() {
    if (!questions.length) return;

    if (
      questions.some(
        (question) =>
          answers[question.id] == null
      )
    ) {
      setError(
        "Answer every question before submitting."
      );
      return;
    }

    setError("");

    setQuizResult(
      evaluateQuiz(questions, answers)
    );
  }

  async function handleCopy() {
    if (!summary) return;

    try {
      await navigator.clipboard.writeText(
        summary.summary
      );

      setCopied(true);
    } catch {
      setError("Unable to copy summary.");
    }
  }

  function renderNotesInput() {
    return (
      <div className="space-y-2">
        <label
          htmlFor="intelligence-notes"
          className="text-sm font-medium"
        >
          Study Notes
        </label>

        <textarea
          id="intelligence-notes"
          value={notes}
          maxLength={50000}
          onChange={(event) =>
            updateNotes(event.target.value)
          }
          placeholder="Paste your study notes here..."
          className="min-h-40 w-full resize-y rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-primary"
        />

        <p className="text-right text-xs text-text-muted">
          {notes.length}/50000 characters
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">

      {/* HEADER */}

      <div className="rounded-xl bg-gradient-to-r from-slate-900 to-blue-700 p-5 text-white">
        <Brain size={30} />

        <h3 className="mt-3 text-xl font-bold">
          Student Intelligence
        </h3>

        <p className="mt-1 text-sm text-blue-100">
          Your unified academic, productivity
          and career intelligence workspace.
        </p>
      </div>

      {/* NAVIGATION */}

      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => changeTab(item)}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${
              tab === item
                ? "bg-primary text-white"
                : "bg-background text-text-secondary"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-danger-light p-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      {/* STEP 55: OVERVIEW */}

      {tab === "Overview" && (
        <section className="space-y-4">

          <Button
            variant="outline"
            icon={RefreshCw}
            onClick={refreshStudentContext}
            disabled={
              contextLoading ||
              generating ||
              !contextSettings?.enabled
            }
          >
            {contextLoading
              ? "Refreshing..."
              : "Refresh Intelligence"}
          </Button>

          {contextError && (
            <p className="text-sm text-danger">
              {contextError}
            </p>
          )}

          <div className="grid grid-cols-3 gap-2">
            {[
              [
                "Connected Modules",
                `${intelligence.connectedModules}/3`,
              ],
              [
                "Recommendations",
                intelligence.totalRecommendations,
              ],
              [
                "High Priority",
                intelligence.highPriority,
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl bg-primary-light p-3"
              >
                <p className="text-xs text-text-secondary">
                  {label}
                </p>

                <p className="mt-2 text-2xl font-bold text-primary">
                  {value}
                </p>
              </div>
            ))}
          </div>

          {/* ACADEMIC */}

          {intelligence.academic && (
            <div className="space-y-3 rounded-xl border border-border p-4">
              <h3 className="font-semibold">
                Academic Intelligence
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-text-secondary">
                    Attendance
                  </p>

                  <p className="text-xl font-bold">
                    {intelligence.academic.attendance == null
                      ? "N/A"
                      : `${intelligence.academic.attendance}%`}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-text-secondary">
                    CGPA
                  </p>

                  <p className="text-xl font-bold">
                    {intelligence.academic.cgpa ?? "N/A"}
                  </p>
                </div>
              </div>

              <Link
                to="/academics"
                className="inline-flex items-center gap-2 text-sm text-primary"
              >
                View Academics
                <ArrowRight size={14} />
              </Link>
            </div>
          )}

          {/* PRODUCTIVITY */}

          {intelligence.productivity && (
            <div className="space-y-3 rounded-xl border border-border p-4">
              <h3 className="font-semibold">
                Productivity Intelligence
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-text-secondary">
                    Pending Tasks
                  </p>

                  <p className="text-xl font-bold">
                    {intelligence.productivity.pendingTasks}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-text-secondary">
                    Study Today
                  </p>

                  <p className="text-xl font-bold">
                    {intelligence.productivity.todayStudyMinutes}m
                  </p>
                </div>
              </div>

              <Link
                to="/productivity"
                className="inline-flex items-center gap-2 text-sm text-primary"
              >
                View Productivity
                <ArrowRight size={14} />
              </Link>
            </div>
          )}

          {/* CAREER */}

          {intelligence.career && (
            <div className="space-y-3 rounded-xl border border-border p-4">
              <h3 className="font-semibold">
                Career Intelligence
              </h3>

              <p className="text-sm text-text-secondary">
                Career Preparation Score
              </p>

              <p className="text-3xl font-bold text-primary">
                {intelligence.career.readiness == null
                  ? "N/A"
                  : `${intelligence.career.readiness}%`}
              </p>

              {intelligence.career.readiness != null && (
                <ProgressBar
                  value={intelligence.career.readiness}
                />
              )}

              <Link
                to="/career"
                className="inline-flex items-center gap-2 text-sm text-primary"
              >
                View Career
                <ArrowRight size={14} />
              </Link>
            </div>
          )}

          {!intelligence.connectedModules && (
            <p className="rounded-lg bg-background p-4 text-sm text-text-secondary">
              Enable Student Context to view
              personalized intelligence.
            </p>
          )}

          <Button
            className="w-full"
            icon={Lightbulb}
            onClick={() =>
              changeTab("Recommendations")
            }
          >
            View Personalized Recommendations
          </Button>
        </section>
      )}

      {/* STEP 52: NOTES SUMMARIZER */}

      {tab === "Notes" && (
        <section className="space-y-4">
          <h3 className="flex items-center gap-2 font-semibold">
            <FileText size={20} />
            Notes Summarizer
          </h3>

          {renderNotesInput()}

          <Select
            label="Summary Length"
            options={summaryOptions}
            value={summaryLength}
            onChange={(event) => {
              setSummaryLength(event.target.value);
              setSummary(null);
              setCopied(false);
            }}
          />

          <Button
            className="w-full"
            icon={Brain}
            onClick={handleSummarize}
          >
            Generate Summary
          </Button>

          {summary && (
            <>
              <div className="grid grid-cols-3 gap-2">
                {[
                  [
                    "Original Words",
                    summary.originalWords,
                  ],
                  [
                    "Summary Words",
                    summary.summaryWords,
                  ],
                  [
                    "Reduction",
                    `${summary.reduction}%`,
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl bg-primary-light p-3"
                  >
                    <p className="text-xs text-text-secondary">
                      {label}
                    </p>

                    <p className="mt-1 text-xl font-bold text-primary">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-3 rounded-xl border border-border p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">
                    Summary
                  </h3>

                  <Button
                    variant="outline"
                    size="sm"
                    icon={Copy}
                    onClick={handleCopy}
                  >
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>

                <p className="whitespace-pre-wrap text-sm leading-relaxed text-text-secondary">
                  {summary.summary}
                </p>
              </div>

              <div className="space-y-2 rounded-xl border border-border p-4">
                <h3 className="font-semibold">
                  Key Points
                </h3>

                {summary.keyPoints.map(
                  (point, index) => (
                    <p
                      key={index}
                      className="text-sm text-text-secondary"
                    >
                      {index + 1}. {point}
                    </p>
                  )
                )}
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">
                  Important Keywords
                </h3>

                <div className="flex flex-wrap gap-2">
                  {summary.keywords.map((word) => (
                    <Badge
                      key={word}
                      variant="primary"
                    >
                      {word}
                    </Badge>
                  ))}
                </div>
              </div>

              <Button
                variant="outline"
                className="w-full"
                onClick={() => changeTab("Quiz")}
              >
                Create Quiz from These Notes
              </Button>
            </>
          )}
        </section>
      )}

      {/* STEP 53: QUIZ GENERATOR */}

      {tab === "Quiz" && (
        <section className="space-y-4">
          <h3 className="font-semibold">
            Practice Quiz Generator
          </h3>

          {renderNotesInput()}

          <Select
            label="Number of Questions"
            options={quizOptions}
            value={questionCount}
            onChange={(event) =>
              setQuestionCount(event.target.value)
            }
          />

          <Button
            className="w-full"
            icon={Brain}
            onClick={handleGenerateQuiz}
          >
            Generate Quiz
          </Button>

          {questions.length > 0 && (
            <>
              <p className="text-sm text-text-secondary">
                Generated {questions.length} questions.
                Answered {Object.keys(answers).length}
                /{questions.length}.
              </p>

              <ProgressBar
                value={Object.keys(answers).length}
                max={questions.length}
              />

              {quizResult && (
                <div className="space-y-2 rounded-xl bg-primary-light p-5 text-center">
                  <p className="text-sm font-medium">
                    Your Quiz Score
                  </p>

                  <p className="text-4xl font-bold text-primary">
                    {quizResult.percentage}%
                  </p>

                  <p className="text-sm">
                    {quizResult.correct} correct out of{" "}
                    {quizResult.total}
                  </p>
                </div>
              )}

              {questions.map((question, index) => (
                <div
                  key={question.id}
                  className="space-y-3 rounded-xl border border-border p-4"
                >
                  <h4 className="text-sm font-semibold leading-relaxed">
                    {index + 1}. {question.question}
                  </h4>

                  {question.options.map((option) => {
                    const selected =
                      answers[question.id] === option;

                    const correct =
                      quizResult &&
                      option === question.answer;

                    const incorrect =
                      quizResult &&
                      selected &&
                      option !== question.answer;

                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={Boolean(quizResult)}
                        onClick={() =>
                          handleAnswer(
                            question.id,
                            option
                          )
                        }
                        className={`flex w-full items-center justify-between rounded-lg border p-3 text-left text-sm ${
                          correct
                            ? "border-success bg-success-light text-success"
                            : incorrect
                            ? "border-danger bg-danger-light text-danger"
                            : selected
                            ? "border-primary bg-primary-light text-primary"
                            : "border-border bg-background"
                        }`}
                      >
                        {option}

                        {correct && (
                          <CheckCircle2 size={18} />
                        )}

                        {incorrect && (
                          <XCircle size={18} />
                        )}
                      </button>
                    );
                  })}

                  {quizResult && (
                    <p className="rounded-lg bg-background p-3 text-xs leading-relaxed text-text-secondary">
                      Source: {question.explanation}
                    </p>
                  )}
                </div>
              ))}

              {!quizResult ? (
                <Button
                  className="w-full"
                  onClick={handleSubmitQuiz}
                >
                  Submit Quiz
                </Button>
              ) : (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setAnswers({});
                    setQuizResult(null);
                    setError("");
                  }}
                >
                  Retry Quiz
                </Button>
              )}
            </>
          )}
        </section>
      )}

      {/* STEP 54: RECOMMENDATIONS */}

      {tab === "Recommendations" && (
        <section className="space-y-3">
          <h3 className="flex items-center gap-2 font-semibold">
            <Lightbulb
              size={20}
              className="text-primary"
            />

            Intelligent Recommendations
          </h3>

          {!intelligence.recommendations.length && (
            <p className="rounded-lg bg-background p-4 text-sm text-text-secondary">
              No recommendations available.
              Enable Student Context and add records.
            </p>
          )}

          {intelligence.recommendations.map(
            (item, index) => (
              <div
                key={`${item.title}-${index}`}
                className="space-y-3 rounded-xl border border-border p-4"
              >
                <div className="flex flex-wrap gap-2">
                  <Badge variant="primary">
                    {item.category}
                  </Badge>

                  <Badge
                    variant={
                      item.priority === "high"
                        ? "danger"
                        : "warning"
                    }
                  >
                    {item.priority}
                  </Badge>
                </div>

                <h4 className="text-sm font-semibold">
                  {item.title}
                </h4>

                <p className="text-sm text-text-secondary">
                  {item.description}
                </p>

                <Link
                  to={item.path}
                  className="inline-flex items-center gap-2 text-sm font-medium text-primary"
                >
                  Take Action
                  <ArrowRight size={15} />
                </Link>
              </div>
            )
          )}
        </section>
      )}

      <p className="text-xs text-text-muted">
        Demo intelligence uses extractive
        summarization, generated fill-in-the-blank
        questions and rule-based recommendations.
        Review generated results before relying
        on them.
      </p>
    </div>
  );
}
