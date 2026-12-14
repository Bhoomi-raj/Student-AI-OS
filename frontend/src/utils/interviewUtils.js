
import {
  interviewCategories,
} from "../constants/interviewOptions";

export function getInterviewCategoryLabel(category) {
  return interviewCategories.find(
    (item) => item.value === category
  )?.label || category;
}

export function getInterviewStatistics(
  questions = [],
  interviews = []
) {
  const prepared = questions.filter(
    (item) => item.status === "prepared"
  ).length;

  const completed = interviews.filter(
    (item) => item.status === "completed"
  );

  const scored = completed.filter(
    (item) =>
      typeof item.score === "number" &&
      Number.isFinite(item.score)
  );

  return {
    totalQuestions: questions.length,
    prepared,

    learning: questions.filter(
      (item) => item.status === "learning"
    ).length,

    bookmarked: questions.filter(
      (item) => item.bookmarked
    ).length,

    preparationProgress: questions.length
      ? Math.round(prepared / questions.length * 100)
      : 0,

    totalInterviews: completed.length,

    averageScore: scored.length
      ? Math.round(
          scored.reduce(
            (sum, item) => sum + item.score,
            0
          ) / scored.length
        )
      : null,
  };
}

export function filterInterviewQuestions(
  questions = [],
  filters = {}
) {
  const search = (filters.search || "")
    .trim()
    .toLowerCase();

  return questions.filter((item) => (
    (!search ||
      `${item.question} ${item.answer}`
        .toLowerCase()
        .includes(search)) &&

    (!filters.category ||
      filters.category === "all" ||
      item.category === filters.category) &&

    (!filters.difficulty ||
      filters.difficulty === "all" ||
      item.difficulty === filters.difficulty) &&

    (!filters.status ||
      filters.status === "all" ||
      item.status === filters.status) &&

    (!filters.bookmarked || item.bookmarked)
  ));
}

export function getInterviewTopicProgress(
  questions = [],
  interviews = []
) {
  return interviewCategories.map((category) => {
    const items = questions.filter(
      (item) => item.category === category.value
    );

    const prepared = items.filter(
      (item) => item.status === "prepared"
    ).length;

    const attempts = interviews
      .filter((item) => item.status === "completed")
      .flatMap((item) => item.answers || [])
      .filter(
        (item) =>
          item.category === category.value &&
          Number.isFinite(item.rating)
      );

    return {
      category: category.value,
      label: category.label,
      total: items.length,
      prepared,

      progress: items.length
        ? Math.round(prepared / items.length * 100)
        : 0,

      averageScore: attempts.length
        ? Math.round(
            attempts.reduce(
              (sum, item) => sum + item.rating,
              0
            ) / (attempts.length * 5) * 100
          )
        : null,
    };
  });
}

export function selectMockQuestions(
  questions = [],
  settings = {}
) {
  const filtered = filterInterviewQuestions(
    questions,
    settings
  );

  const shuffled = [...filtered];

  // Fisher-Yates shuffle
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i],
    ];
  }

  return shuffled.slice(
    0,
    Number(settings.questionCount) || 5
  );
}

export function calculateInterviewScore(answers = []) {
  if (!answers.length) return null;

  return Math.round(
    answers.reduce(
      (sum, answer) => sum + answer.rating,
      0
    ) / (answers.length * 5) * 100
  );
}

export function generateInterviewInsights(
  questions = [],
  interviews = []
) {
  const topics = getInterviewTopicProgress(
    questions,
    interviews
  );

  const insights = [];

  const weakTopic = topics
    .filter((item) => item.averageScore !== null)
    .sort(
      (a, b) => a.averageScore - b.averageScore
    )[0];

  if (weakTopic && weakTopic.averageScore < 70) {
    insights.push({
      id: "weak-topic",
      title: `Improve ${weakTopic.label}`,
      description:
        `Your self-assessed mock score is ${weakTopic.averageScore}%. Revise this topic before your next interview.`,
      type: "warning",
    });
  }

  const incomplete = topics
    .filter(
      (item) => item.total > 0 && item.progress < 100
    )
    .sort((a, b) => a.progress - b.progress)[0];

  if (incomplete) {
    insights.push({
      id: "preparation",
      title: `Practice ${incomplete.label}`,
      description:
        `${incomplete.total - incomplete.prepared} questions remain unprepared.`,
      type: "primary",
    });
  }

  if (!interviews.some(
    (item) => item.status === "completed"
  )) {
    insights.push({
      id: "first-mock",
      title: "Complete your first mock interview",
      description:
        "Practice answering questions without reading the reference answers first.",
      type: "primary",
    });
  }

  const bookmarked = questions.filter(
    (item) => item.bookmarked
  ).length;

  if (bookmarked) {
    insights.push({
      id: "bookmarks",
      title: "Revise bookmarked questions",
      description:
        `You have ${bookmarked} bookmarked questions available for revision.`,
      type: "primary",
    });
  }

  return insights;
}
