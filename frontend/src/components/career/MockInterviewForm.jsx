
import { useState } from "react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

import {
  interviewCategories,
  interviewDifficulties,
  mockQuestionCounts,
  initialMockInterviewForm,
} from "../../constants/interviewOptions";

import {
  filterInterviewQuestions,
  selectMockQuestions,
} from "../../utils/interviewUtils";

function MockInterviewForm({
  questions = [],
  onStart,
  onCancel,
}) {
  const [form, setForm] = useState(
    initialMockInterviewForm
  );

  const [error, setError] = useState("");

  const available = filterInterviewQuestions(
    questions,
    form
  ).length;

  function update(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!form.title.trim()) {
      setError("Enter an interview title");
      return;
    }

    const selected = selectMockQuestions(
      questions,
      form
    );

    if (!selected.length) {
      setError("No questions match your selection");
      return;
    }

    onStart({
      ...form,
      questions: selected,
      startedAt: Date.now(),
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
    >

      <Input
        label="Interview Title"
        value={form.title}
        required
        maxLength={150}
        onChange={(event) =>
          update("title", event.target.value)
        }
      />

      <Select
        label="Interview Category"
        options={[
          { label: "Mixed Interview", value: "all" },
          ...interviewCategories,
        ]}
        value={form.category}
        onChange={(event) =>
          update("category", event.target.value)
        }
      />

      <Select
        label="Difficulty"
        options={[
          { label: "Mixed Difficulty", value: "all" },
          ...interviewDifficulties,
        ]}
        value={form.difficulty}
        onChange={(event) =>
          update("difficulty", event.target.value)
        }
      />

      <Select
        label="Number of Questions"
        options={mockQuestionCounts}
        value={form.questionCount}
        onChange={(event) =>
          update("questionCount", event.target.value)
        }
      />

      <div className="bg-primary-light rounded-lg p-3">

        <p className="text-sm text-primary">
          {available} matching questions available.
        </p>

        <p className="text-xs text-text-secondary mt-1">
          This session will contain {
            Math.min(
              available,
              Number(form.questionCount)
            )
          } questions.
        </p>

      </div>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3">

        <Button
          variant="outline"
          onClick={onCancel}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          disabled={!available}
        >
          Start Interview
        </Button>

      </div>

    </form>
  );
}

export default MockInterviewForm;
