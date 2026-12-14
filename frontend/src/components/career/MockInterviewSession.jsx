
import { useState, useEffect } from "react";

import {
  Clock,
  ArrowRight,
  CircleCheck,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import ProgressBar from "../ui/ProgressBar";

import {
  answerRatings,
  interviewDifficultyVariants,
} from "../../constants/interviewOptions";

import {
  getInterviewCategoryLabel,
} from "../../utils/interviewUtils";

function MockInterviewSession({
  session,
  onComplete,
  onCancel,
  saving = false,
}) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [rating, setRating] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [error, setError] = useState("");
  const [elapsed, setElapsed] = useState(0);

  const questions = session.questions;

  const question = questions[index];

  const isLast = index === questions.length - 1;

  useEffect(() => {
    function tick() {
      setElapsed(
        Math.max(
          0,
          Math.floor(
            (Date.now() - session.startedAt) / 1000
          )
        )
      );
    }

    tick();

    const timer = setInterval(tick, 1000);

    return () => clearInterval(timer);
  }, [session.startedAt]);

  const timerLabel = [
    Math.floor(elapsed / 60),
    elapsed % 60,
  ].map(
    (value) => String(value).padStart(2, "0")
  ).join(":");

  async function handleNext() {
    if (rating === null || !revealed || saving) {
      return;
    }

    setError("");

    const updatedAnswers = [
      ...answers,
      {
        questionId: question.id,
        answer: answer.trim(),
        rating,
      },
    ];

    if (isLast) {
      try {
        await onComplete({
          title: session.title,
          category: session.category,
          difficulty: session.difficulty,
          answers: updatedAnswers,
          durationSeconds: Math.max(
            0,
            Math.floor(
              (Date.now() - session.startedAt) / 1000
            )
          ),
        });
      } catch (error) {
        setError(
          error.message || "Unable to save interview"
        );
      }

      return;
    }

    setAnswers(updatedAnswers);
    setIndex((previous) => previous + 1);
    setAnswer("");
    setRating(null);
    setRevealed(false);
  }

  return (
    <Card className="space-y-6">

      <div className="flex flex-wrap justify-between items-center gap-3">

        <div>

          <h2 className="text-xl font-bold">
            {session.title}
          </h2>

          <p className="text-sm text-text-secondary">
            Question {index + 1} of {questions.length}
          </p>

        </div>

        <div className="flex items-center gap-2 text-primary font-semibold">
          <Clock size={18} />
          {timerLabel}
        </div>

      </div>

      <ProgressBar
        value={answers.length}
        max={questions.length}
      />

      <div className="bg-background rounded-xl p-5 space-y-3">

        <div className="flex flex-wrap gap-2">

          <Badge variant="neutral">
            {getInterviewCategoryLabel(
              question.category
            )}
          </Badge>

          <Badge
            variant={
              interviewDifficultyVariants[
                question.difficulty
              ]
            }
          >
            {question.difficulty}
          </Badge>

        </div>

        <h3 className="text-lg font-semibold">
          {question.question}
        </h3>

      </div>

      <div>

        <label className="text-sm font-medium">

          Your Answer

          <textarea
            rows={6}
            maxLength={10000}
            value={answer}
            disabled={revealed || saving}
            onChange={(event) =>
              setAnswer(event.target.value)
            }
            placeholder="Explain the concept in your own words..."
            className="block w-full mt-2 border border-border rounded-xl p-4 text-sm outline-none focus:border-primary disabled:bg-background"
          />

        </label>

      </div>

      {!revealed ? (
        <Button
          variant="outline"
          onClick={() => setRevealed(true)}
        >
          {answer.trim()
            ? "Compare with Reference Answer"
            : "Skip and Reveal Answer"}
        </Button>
      ) : (
        <div className="space-y-5">

          <div className="bg-primary-light rounded-xl p-4">

            <h4 className="font-semibold text-primary mb-2">
              Reference Answer
            </h4>

            <p className="text-sm leading-relaxed">
              {question.answer}
            </p>

          </div>

          <div>

            <h4 className="font-semibold mb-3">
              Rate Your Original Answer
            </h4>

            <div className="space-y-2">

              {answerRatings.map((item) => (
                <label
                  key={item.value}
                  className={`flex items-center gap-3 border rounded-lg p-3 cursor-pointer ${
                    rating === item.value
                      ? "border-primary bg-primary-light"
                      : "border-border"
                  }`}
                >

                  <input
                    type="radio"
                    name="answer-rating"
                    checked={rating === item.value}
                    disabled={saving}
                    onChange={() =>
                      setRating(item.value)
                    }
                    className="accent-primary"
                  />

                  <span className="text-sm font-medium">
                    {item.value}/5
                  </span>

                  <span className="text-sm text-text-secondary">
                    {item.label}
                  </span>

                </label>
              ))}

            </div>

          </div>

        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex flex-wrap justify-between gap-3 border-t border-border pt-4">

        <Button
          variant="outline"
          disabled={saving}
          onClick={onCancel}
        >
          End Session
        </Button>

        <Button
          icon={isLast ? CircleCheck : ArrowRight}
          disabled={
            saving || !revealed || rating === null
          }
          onClick={handleNext}
        >
          {saving
            ? "Saving..."
            : isLast
            ? "Finish Interview"
            : "Next Question"}
        </Button>

      </div>

    </Card>
  );
}

export default MockInterviewSession;
