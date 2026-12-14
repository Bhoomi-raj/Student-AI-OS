import {
  analyzeAttendance,
  analyzeSubjectPerformance,
  analyzeExams,
  analyzeAcademicRisks,
  generateAcademicRecommendations,
} from "../utils/academicAIUtils";

export function getAcademicIntelligence(context) {
  if (!context) return null;

  return {
    attendance: analyzeAttendance(context),
    subjects: analyzeSubjectPerformance(context),
    exams: analyzeExams(context),
    risks: analyzeAcademicRisks(context),
    recommendations:
      generateAcademicRecommendations(context),
  };
}

export function generateAcademicAIResponse(
  message,
  context
) {
  const query = message.toLowerCase();

  const intent = /attendance|weak|marks|performance|exam|risk|cgpa|sgpa|recommend|academic|subject|improve/
    .test(query);

  if (!intent) return null;

  if (!context) {
    return "Academic context is disabled or unavailable. Enable Academic Data from Student Context.";
  }

  const intelligence =
    getAcademicIntelligence(context);

  if (/attendance/.test(query)) {
    const results = intelligence.attendance
      .map((subject) => {
        const recovery = subject.recovery;

        if (!recovery || recovery.percentage === null) {
          return `• ${subject.name}: No attendance recorded.`;
        }

        if (recovery.classesNeeded === null) {
          return `• ${subject.name}: ${recovery.percentage}% — target cannot be reached through future attendance alone.`;
        }

        return `• ${subject.name}: ${recovery.percentage}%
  Classes needed: ${recovery.classesNeeded}
  Classes you can miss: ${recovery.classesCanMiss}`;
      })
      .join("\n\n");

    return `Attendance Recovery Analysis

Overall attendance: ${context.attendance ?? "Unavailable"}%
Target: ${context.attendanceTarget}%

${results || "No subject records available."}

Classes needed assumes you attend every upcoming class until the target is reached.`;
  }

  if (/risk/.test(query)) {
    return `Academic Risk Analysis

${intelligence.risks
  .map(
    (risk) =>
      `• [${risk.level.toUpperCase()}] ${risk.title}\n  ${risk.description}`
  )
  .join("\n\n") || "No risks identified in available records."}`;
  }

  if (/weak|marks|performance/.test(query)) {
    return `Subject Performance Analysis

${intelligence.subjects
  .map(
    (subject) =>
      `• ${subject.subject}: ${subject.percentage}% (${subject.risk} risk)`
  )
  .join("\n") || "No marks recorded."}

Prioritize subjects with the lowest recorded performance.`;
  }

  if (/exam/.test(query)) {
    return `Exam Preparation Priorities

${intelligence.exams
  .map(
    (exam, index) =>
      `${index + 1}. ${exam.subject}
Days remaining: ${exam.daysRemaining}
Preparation: ${exam.preparation === null ? "Unknown" : `${exam.preparation}%`}
Priority score: ${exam.priorityScore}/100`
  )
  .join("\n\n") || "No upcoming exams recorded."}`;
  }

  if (/cgpa|sgpa/.test(query)) {
    return `CGPA Improvement Advisor

Current CGPA: ${context.cgpa ?? "Unavailable"}

Open Academic Intelligence and use the CGPA Target Calculator.

Enter:
1. Current CGPA
2. Completed credits
3. Upcoming semester credits
4. Target CGPA

The calculator will determine the required SGPA and whether the target is achievable.`;
  }

  return `Academic Improvement Recommendations

${intelligence.recommendations
  .map(
    (recommendation, index) =>
      `${index + 1}. ${recommendation}`
  )
  .join("\n\n")}`;
}