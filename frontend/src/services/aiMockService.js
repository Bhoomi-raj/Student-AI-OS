


import {
  generateSummarizerResponse,
  generateQuizResponse,
  generateRecommendationsResponse,
} from "./aiIntelligenceService";
import {
  generateAcademicAIResponse,
} from "./academicAIService";
import {
  generateAIPlannerResponse,
} from "./aiPlannerService";
import {
  aiModes,
  AI_MAX_MESSAGE_LENGTH,
} from "../constants/aiOptions";

import {
  generateAICareerResponse,
} from "./aiCareerService";


function delay(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(
        new DOMException("Aborted", "AbortError")
      );
      return;
    }

    function cleanup() {
      signal?.removeEventListener("abort", onAbort);
    }

    function onAbort() {
      clearTimeout(timer);
      cleanup();

      reject(
        new DOMException("Aborted", "AbortError")
      );
    }

    const timer = setTimeout(() => {
      cleanup();
      resolve();
    }, ms);

    signal?.addEventListener(
      "abort",
      onAbort,
      { once: true }
    );
  });
}

// ACADEMIC INTELLIGENCE

function academicResponse(context) {
  if (!context) {
    return "Academic context is unavailable or disabled.";
  }

  const weakSubjects =
    context.lowAttendanceSubjects.length
      ? context.lowAttendanceSubjects
          .map(
            (subject) =>
              `• ${subject.name}: ${subject.attendance}%`
          )
          .join("\n")
      : "No recorded subjects below your attendance target.";

  const exams = context.upcomingExams.length
    ? context.upcomingExams
        .map(
          (exam) =>
            `• ${exam.subject} — ${exam.date}`
        )
        .join("\n")
    : "No upcoming exams recorded.";

  return `Based on your academic records:

Attendance: ${context.attendance ?? "Unavailable"}${context.attendance !== null ? "%" : ""}
Attendance target: ${context.attendanceTarget}%
CGPA: ${context.cgpa ?? "Unavailable"}
Total subjects: ${context.totalSubjects}

Subjects requiring attendance improvement:
${weakSubjects}

Upcoming exams:
${exams}

Recommendation:
Prioritize subjects below your attendance target and prepare for your nearest upcoming exam.`;
}

// PRODUCTIVITY INTELLIGENCE

function productivityResponse(context) {
  if (!context) {
    return "Productivity context is unavailable or disabled.";
  }

  const priorityTasks =
    context.highPriorityTasks.length
      ? context.highPriorityTasks
          .map(
            (task) => `• ${task.title}`
          )
          .join("\n")
      : "No high-priority pending tasks.";

  const remainingStudy =
    context.dailyStudyGoal !== null
      ? Math.max(
          0,
          context.dailyStudyGoal -
            context.todayStudyMinutes
        )
      : null;

  return `Here is your productivity overview:

Pending tasks: ${context.pendingTasks}
Completed tasks: ${context.completedTasks}
Overdue tasks: ${context.overdueTasks.length}
Study time today: ${context.todayStudyMinutes} minutes
Remaining daily study target: ${remainingStudy ?? "Not configured"}${remainingStudy !== null ? " minutes" : ""}

High-priority tasks:
${priorityTasks}

Recommendation:
Complete urgent tasks first and use focused study sessions to work toward your daily target.`;
}

// CAREER INTELLIGENCE

function careerResponse(context) {
  if (!context) {
    return "Career context is unavailable or disabled.";
  }

  const gaps = context.skillGaps.length
    ? context.skillGaps
        .slice(0, 3)
        .map(
          (skill) =>
            `• ${skill.name}: ${skill.gap} percentage-point gap`
        )
        .join("\n")
    : "No recorded skill gaps.";

  const weakTopics = context.weakDSATopics.length
    ? context.weakDSATopics
        .map(
          (topic) =>
            `• ${topic.name}: ${topic.progress}%`
        )
        .join("\n")
    : "No weak topics identified by the current threshold.";

  return `Based on your career preparation:

Target role: ${context.targetRole || "Not configured"}
Skills tracked: ${context.totalSkills}
DSA problems solved: ${context.dsaSolved}
DSA target: ${context.dsaTarget ?? "Not configured"}
Completed projects: ${context.completedProjects}
Active applications: ${context.activeApplications}

Skills requiring improvement:
${gaps}

DSA topics requiring attention:
${weakTopics}

Recommendation:
Work on your largest skill gaps, strengthen weak DSA topics and complete portfolio projects.`;
}

// CONTEXT-AWARE MOCK RESPONSES

function generateMockResponse(
  message,
  mode,
  context
) {
  const query = message.toLowerCase();

  if (
    query.includes("normalization") &&
    ["general", "academic"].includes(mode)
  ) {
    return `Database normalization organizes relational database tables to reduce redundancy and improve consistency.

1NF: Each field contains an atomic value.
2NF: Non-key attributes depend on the complete candidate key.
3NF: Removes inappropriate transitive dependencies between non-key attributes.

Example:
Separate student information and department information into different tables and connect them using a foreign key.`;
  }

  if (mode === "academic") {
  const response = generateAcademicAIResponse(
    message,
    context?.academic
  );

  return response || academicResponse(
    context?.academic
  );
}

  if (mode === "career") {
  return generateAICareerResponse(
    message,
    context
  );
}

 if (mode === "planner") {
  return generateAIPlannerResponse(
    message,
    context
  );
}

  if (mode === "summarizer") {
  return generateSummarizerResponse(message);
}

  if (mode === "quiz") {
  return generateQuizResponse(message);
}

 if (
  /attendance|cgpa|sgpa|exam|academic|subject|marks/
    .test(query)
) {
  return (
    generateAcademicAIResponse(
      message,
      context?.academic
    ) ||
    academicResponse(context?.academic)
  );
}

  if (
    /career|internship|dsa|skill|job|project/
      .test(query)
  ) {
   return generateAICareerResponse(
    message,
    context
  );
  }

  if (
    /task|goal|productivity|study|schedule/
      .test(query)
  ) {
    return productivityResponse(
      context?.productivity
    );
  }

  return `I can help you review your academic performance, productivity and career preparation.

Try asking:
• How is my attendance?
• What tasks should I complete?
• Which skills should I improve?
• How is my DSA preparation?

This is a rule-based demonstration. Real AI question answering will be available after backend integration.`;
}

export async function sendAIMessage({
  message,
  mode = "general",
  history = [],
  context = null,
  signal,
}) {
  if (
    typeof message !== "string" ||
    !message.trim()
  ) {
    throw new Error("Message is required.");
  }

  if (message.length > AI_MAX_MESSAGE_LENGTH) {
    throw new Error("Message is too long.");
  }

  if (!aiModes.some((item) => item.id === mode)) {
    throw new Error("Invalid assistant mode.");
  }

  if (!Array.isArray(history)) {
    throw new Error("Invalid conversation history.");
  }

  await delay(1000, signal);

  return {
    content: generateMockResponse(
      message.trim(),
      mode,
      context
    ),

    model: "student-context-engine-v1",

    isMock: true,

    contextUsed: Object.keys(context || {}),

    createdAt: new Date().toISOString(),
  };
}
