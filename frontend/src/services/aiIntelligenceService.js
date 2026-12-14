
import {
  getAcademicIntelligence,
} from "./academicAIService";

import {
  getCareerIntelligence,
} from "./aiCareerService";

const STOP_WORDS = new Set(
  `a an the is are was were be been being
  of to in on at for from by with as and or
  but it its this that these those which who
  what when where how can could should would
  will may might must have has had do does did
  not also such than then they them their
  there here we you your our all some any
  more most very into about using used use`
    .split(/\s+/)
    .filter(Boolean)
);

function tokenize(text) {
  return (
    text.toLowerCase().match(/[a-z][a-z0-9-]*/g) || []
  ).filter(
    (word) =>
      word.length > 2 &&
      !STOP_WORDS.has(word)
  );
}

function getSentences(text) {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length >= 20);
}

function validateNotes(text) {
  if (typeof text !== "string") {
    throw new Error("Enter valid study notes.");
  }

  if (text.trim().length < 80) {
    throw new Error(
      "Enter at least 80 characters of study notes."
    );
  }

  if (text.length > 50000) {
    throw new Error(
      "Notes cannot exceed 50,000 characters."
    );
  }
}

function getWordFrequency(text) {
  const frequencies = new Map();

  tokenize(text).forEach((word) => {
    frequencies.set(
      word,
      (frequencies.get(word) || 0) + 1
    );
  });

  return frequencies;
}

// ==========================================
// STEP 52: NOTES SUMMARIZER
// ==========================================

export function summarizeNotes(
  text,
  length = "medium"
) {
  validateNotes(text);

  const sentences = getSentences(text);

  if (!sentences.length) {
    throw new Error(
      "Enter notes containing complete sentences."
    );
  }

  const frequencies = getWordFrequency(text);

  const ratios = {
    short: 0.2,
    medium: 0.35,
    detailed: 0.6,
  };

  const ratio = ratios[length] || ratios.medium;

  const ranked = sentences
    .map((sentence, index) => {
      const words = tokenize(sentence);

      const score =
        words.reduce(
          (sum, word) =>
            sum + (frequencies.get(word) || 0),
          0
        ) / Math.max(words.length, 1);

      return {
        sentence,
        index,
        score,
      };
    })
    .sort((a, b) => b.score - a.score);

  const count = Math.min(
    sentences.length,
    Math.max(
      1,
      Math.ceil(sentences.length * ratio)
    )
  );

  const keyPoints = ranked
    .slice(0, count)
    .sort((a, b) => a.index - b.index)
    .map((item) => item.sentence);

  const summary = keyPoints.join(" ");

  const keywords = [...frequencies.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word]) => word);

  const originalWords = text
    .trim()
    .split(/\s+/).length;

  const summaryWords = summary
    .trim()
    .split(/\s+/).length;

  return {
    summary,
    keyPoints,
    keywords,
    originalWords,
    summaryWords,

    reduction: Math.max(
      0,
      Math.round(
        (1 - summaryWords / originalWords) * 100
      )
    ),

    readingMinutes: Math.max(
      1,
      Math.ceil(summaryWords / 200)
    ),
  };
}

// ==========================================
// STEP 53: QUIZ GENERATOR
// ==========================================

function shuffle(items) {
  const result = [...items];

  for (
    let index = result.length - 1;
    index > 0;
    index--
  ) {
    const randomIndex = Math.floor(
      Math.random() * (index + 1)
    );

    [result[index], result[randomIndex]] = [
      result[randomIndex],
      result[index],
    ];
  }

  return result;
}

export function generateQuiz(
  text,
  questionCount = 5
) {
  validateNotes(text);

  const sentences = getSentences(text);

  const frequencies = getWordFrequency(text);

  const vocabulary = [
    ...frequencies.keys(),
  ];

  if (vocabulary.length < 4) {
    throw new Error(
      "Add more detailed notes to generate a quiz."
    );
  }

  const questions = [];

  const requestedCount = Number(questionCount);

  const limit = Math.min(
    20,
    Math.max(
      1,
      Number.isFinite(requestedCount)
        ? Math.floor(requestedCount)
        : 5
    )
  );

  const usedAnswers = new Set();

  for (const sentence of shuffle(sentences)) {
    if (questions.length >= limit) break;

    const words = [...new Set(tokenize(sentence))]
      .filter(
        (word) =>
          word.length >= 4 &&
          !usedAnswers.has(word)
      )
      .sort(
        (a, b) =>
          (frequencies.get(b) || 0) -
          (frequencies.get(a) || 0)
      );

    if (!words.length) continue;

    const answer = words[0];

    const distractors = shuffle(
      vocabulary.filter(
        (word) =>
          word !== answer &&
          !tokenize(sentence).includes(word)
      )
    ).slice(0, 3);

    if (distractors.length < 3) continue;

    const escapedAnswer = answer.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const question = sentence.replace(
      new RegExp(
        `\\b${escapedAnswer}\\b`,
        "gi"
      ),
      "________"
    );

    if (question === sentence) continue;

    questions.push({
      id: crypto.randomUUID(),
      question: `Fill in the blank: ${question}`,
      options: shuffle([
        answer,
        ...distractors,
      ]),
      answer,
      explanation: sentence,
    });

    usedAnswers.add(answer);
  }

  if (!questions.length) {
    throw new Error(
      "Unable to generate questions. Add more detailed notes."
    );
  }

  return questions;
}

export function evaluateQuiz(
  questions,
  answers
) {
  const results = questions.map((question) => {
    const selected =
      answers[question.id] ?? null;

    return {
      ...question,
      selected,
      correct: selected === question.answer,
    };
  });

  const correct = results.filter(
    (result) => result.correct
  ).length;

  return {
    total: questions.length,
    correct,
    incorrect: questions.length - correct,

    percentage: questions.length
      ? Math.round(
          correct / questions.length * 100
        )
      : 0,

    results,
  };
}

// ==========================================
// STEP 54: INTELLIGENT RECOMMENDATIONS
// ==========================================

export function getIntelligentRecommendations(
  context
) {
  const recommendations = [];

  const academic = context?.academic;

  const productivity = context?.productivity;

  const career = context?.career;

  function add(
    category,
    priority,
    title,
    description,
    path
  ) {
    recommendations.push({
      category,
      priority,
      title,
      description,
      path,
    });
  }

  // ACADEMIC RECOMMENDATIONS

  if (academic) {
    const analysis =
      getAcademicIntelligence(academic);

    for (const subject of
      academic.lowAttendanceSubjects || []) {
      add(
        "Academic",
        "high",
        `Improve attendance in ${subject.name}`,
        "Attend upcoming classes and review your attendance recovery plan.",
        "/academics/attendance"
      );
    }

    for (const exam of
      (analysis?.exams || []).slice(0, 2)) {
      add(
        "Academic",
        exam.risk === "high"
          ? "high"
          : "medium",
        `Prepare for ${exam.subject || exam.title || "upcoming exam"}`,
        "Allocate focused revision time based on the examination deadline.",
        "/academics/exams"
      );
    }

    if (academic.pendingAssignments?.length) {
      add(
        "Academic",
        "medium",
        "Complete pending assignments",
        `${academic.pendingAssignments.length} assignments require attention.`,
        "/academics/assignments"
      );
    }
  }

  // PRODUCTIVITY RECOMMENDATIONS

  if (productivity) {
    if (productivity.overdueTasks?.length) {
      add(
        "Productivity",
        "high",
        "Resolve overdue tasks",
        `${productivity.overdueTasks.length} tasks are overdue.`,
        "/productivity/tasks"
      );
    }

    const remainingStudy = Math.max(
      0,
      (Number(productivity.dailyStudyGoal) || 0) -
        (Number(productivity.todayStudyMinutes) || 0)
    );

    if (remainingStudy > 0) {
      add(
        "Productivity",
        "medium",
        "Complete today's study target",
        `${remainingStudy} study minutes remain to reach your daily target.`,
        "/productivity/focus"
      );
    }

    if (productivity.highPriorityTasks?.length) {
      add(
        "Productivity",
        "high",
        "Prioritize important tasks",
        `${productivity.highPriorityTasks.length} high-priority tasks are pending.`,
        "/productivity/tasks"
      );
    }
  }

  // CAREER RECOMMENDATIONS

  if (career) {
    const analysis =
      getCareerIntelligence(career);

    const paths = {
      Skills: "/career/skills",
      DSA: "/career/dsa",
      Projects: "/career/projects",
      Applications: "/career/applications",
    };

    for (const item of
      (analysis?.recommendations || []).slice(0, 5)) {
      add(
        "Career",
        item.priority,
        item.title,
        item.description,
        paths[item.category] || "/career"
      );
    }
  }

  const priorityOrder = {
    high: 0,
    medium: 1,
    low: 2,
  };

  return recommendations.sort(
    (a, b) =>
      (priorityOrder[a.priority] ?? 3) -
      (priorityOrder[b.priority] ?? 3)
  );
}

// ==========================================
// STEP 55: UNIFIED INTELLIGENCE
// ==========================================

export function getUnifiedIntelligence(
  context
) {
  const recommendations =
    getIntelligentRecommendations(context);

  const careerAnalysis = context?.career
    ? getCareerIntelligence(context.career)
    : null;

  return {
    academic: context?.academic || null,

    productivity: context?.productivity || null,

    career: careerAnalysis,

    recommendations,

    highPriority: recommendations.filter(
      (item) => item.priority === "high"
    ).length,

    totalRecommendations:
      recommendations.length,

    connectedModules: [
      context?.academic,
      context?.productivity,
      context?.career,
    ].filter(Boolean).length,
  };
}

// ==========================================
// CHAT INTEGRATION
// ==========================================

export function generateSummarizerResponse(
  message
) {
  try {
    const result = summarizeNotes(message);

    return `NOTES SUMMARY

${result.summary}

KEY POINTS

${result.keyPoints
  .map((point, index) => `${index + 1}. ${point}`)
  .join("\n")}

IMPORTANT KEYWORDS

${result.keywords.join(", ")}

Original words: ${result.originalWords}
Summary words: ${result.summaryWords}
Reduction: ${result.reduction}%

This is an extractive summary of the supplied text.`;
  } catch (error) {
    return `${error.message}

Paste your study notes directly into the chat or open the Intelligence Dashboard and select Notes.`;
  }
}

export function generateQuizResponse(message) {
  try {
    const questions = generateQuiz(message, 5);

    return `PRACTICE QUIZ

${questions
  .map(
    (question, index) =>
      `${index + 1}. ${question.question}\n` +
      question.options
        .map(
          (option, optionIndex) =>
            `${String.fromCharCode(65 + optionIndex)}. ${option}`
        )
        .join("\n")
  )
  .join("\n\n")}

ANSWER KEY

${questions
  .map(
    (question, index) =>
      `${index + 1}. ${question.answer}`
  )
  .join("\n")}

Open the Intelligence Dashboard for interactive quiz scoring.`;
  } catch (error) {
    return `${error.message}

Paste detailed study notes to generate practice questions.`;
  }
}

export function generateRecommendationsResponse(
  context
) {
  const recommendations =
    getIntelligentRecommendations(context);

  if (!recommendations.length) {
    return "No personalized recommendations are available. Enable Student Context and add academic, productivity or career records.";
  }

  return `YOUR PERSONALIZED RECOMMENDATIONS

${recommendations
  .map(
    (item, index) =>
      `${index + 1}. ${item.title}\n` +
      `Category: ${item.category}\n` +
      `Priority: ${item.priority.toUpperCase()}\n` +
      item.description
  )
  .join("\n\n")}`;
}
