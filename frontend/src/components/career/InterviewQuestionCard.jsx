
import { useState } from "react";

import {
  Bookmark,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Select from "../ui/Select";

import {
  preparationStatuses,
  preparationStatusVariants,
  interviewDifficultyVariants,
} from "../../constants/interviewOptions";

import {
  getInterviewCategoryLabel,
} from "../../utils/interviewUtils";

function InterviewQuestionCard({
  question,
  onStatusChange,
  onBookmark,
  onSaveNotes,
  saving = false,
}) {
  const [expanded, setExpanded] = useState(false);
  const [notes, setNotes] = useState(
    question.notes || ""
  );

  return (
    <Card className="space-y-4">

      <div className="flex items-start gap-3">

        <h3 className="font-semibold flex-1">
          {question.question}
        </h3>

        <button
          type="button"
          aria-label="Bookmark question"
          aria-pressed={question.bookmarked}
          disabled={saving}
          onClick={() => onBookmark(question.id)}
          className={
            question.bookmarked
              ? "text-primary"
              : "text-text-muted hover:text-primary"
          }
        >
          <Bookmark
            size={20}
            fill={
              question.bookmarked
                ? "currentColor"
                : "none"
            }
          />
        </button>

      </div>

      <div className="flex flex-wrap gap-2">

        <Badge variant="neutral">
          {getInterviewCategoryLabel(question.category)}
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

        <Badge
          variant={
            preparationStatusVariants[question.status]
          }
        >
          {preparationStatuses.find(
            (item) => item.value === question.status
          )?.label}
        </Badge>

      </div>

      <Select
        label="Preparation Status"
        options={preparationStatuses}
        value={question.status}
        disabled={saving}
        onChange={(event) =>
          onStatusChange(
            question.id,
            event.target.value
          )
        }
      />

      <Button
        variant="outline"
        size="sm"
        icon={expanded ? ChevronUp : ChevronDown}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? "Hide Answer" : "Reveal Answer"}
      </Button>

      {expanded && (
        <div className="space-y-4 border-t border-border pt-4">

          <div className="bg-background rounded-lg p-4">

            <h4 className="text-sm font-semibold mb-2">
              Reference Answer
            </h4>

            <p className="text-sm text-text-secondary leading-relaxed">
              {question.answer}
            </p>

          </div>

          <div>

            <label className="text-sm font-medium">
              Personal Notes

              <textarea
                rows={3}
                maxLength={5000}
                value={notes}
                disabled={saving}
                onChange={(event) =>
                  setNotes(event.target.value)
                }
                placeholder="Write your own explanation..."
                className="block mt-2 w-full border border-border rounded-lg p-3 text-sm outline-none focus:border-primary"
              />

            </label>

            <Button
              size="sm"
              className="mt-2"
              disabled={
                saving ||
                notes === (question.notes || "")
              }
              onClick={() =>
                onSaveNotes(question.id, notes)
              }
            >
              Save Notes
            </Button>

          </div>

        </div>
      )}

    </Card>
  );
}

export default InterviewQuestionCard;
