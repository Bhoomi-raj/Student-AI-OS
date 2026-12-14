
import { gradeScale } from "../constants/gradeOptions";

// PERCENTAGE

export function calculatePercentage(obtained, total) {
  if (total <= 0) return null;

  return (obtained / total) * 100;
}

// GRADE

export function calculateGrade(percentage) {
  if (
    percentage === null ||
    !Number.isFinite(percentage) ||
    percentage < 0 ||
    percentage > 100
  ) {
    return {
      grade: "N/A",
      point: null,
    };
  }

  return gradeScale.find(
    (item) => percentage >= item.minimum
  );
}

// SUBJECT PERFORMANCE

export function getSubjectPerformance(
  subjects = [],
  marks = []
) {
  return subjects.map((subject) => {
    const subjectMarks = marks.filter(
      (mark) => mark.subjectId === subject.id
    );

    const obtainedMarks = subjectMarks.reduce(
      (sum, mark) => sum + mark.obtainedMarks,
      0
    );

    const totalMarks = subjectMarks.reduce(
      (sum, mark) => sum + mark.totalMarks,
      0
    );

    const percentage = calculatePercentage(
      obtainedMarks,
      totalMarks
    );

    const grade = calculateGrade(percentage);

    return {
      subjectId: subject.id,
      name: subject.name,
      code: subject.code,
      credits: subject.credits,
      color: subject.color,

      obtainedMarks,
      totalMarks,
      percentage,

      grade: grade.grade,
      gradePoint: grade.point,

      assessments: subjectMarks.length,
    };
  });
}

// SGPA

export function calculateSGPA(performance = []) {
  const gradedSubjects = performance.filter(
    (subject) => subject.gradePoint !== null
  );

  const totalCredits = gradedSubjects.reduce(
    (sum, subject) => sum + subject.credits,
    0
  );

  if (totalCredits === 0) return null;

  const weightedPoints = gradedSubjects.reduce(
    (sum, subject) =>
      sum + subject.credits * subject.gradePoint,
    0
  );

  return weightedPoints / totalCredits;
}

// CGPA

export function calculateCGPA(semesters = []) {
  const validSemesters = semesters.filter(
    (semester) =>
      Number.isFinite(semester.sgpa) &&
      semester.sgpa >= 0 &&
      semester.sgpa <= 10 &&
      semester.credits > 0
  );

  const totalCredits = validSemesters.reduce(
    (sum, semester) => sum + semester.credits,
    0
  );

  if (totalCredits === 0) return null;

  const weightedPoints = validSemesters.reduce(
    (sum, semester) =>
      sum + semester.sgpa * semester.credits,
    0
  );

  return weightedPoints / totalCredits;
}

// CGPA PREDICTION

export function calculateRequiredSGPA(
  currentCGPA,
  completedCredits,
  targetCGPA,
  remainingCredits
) {
  if (
    !Number.isFinite(currentCGPA) ||
    !Number.isFinite(targetCGPA) ||
    !Number.isFinite(completedCredits) ||
    !Number.isFinite(remainingCredits) ||
    currentCGPA < 0 ||
    currentCGPA > 10 ||
    targetCGPA < 0 ||
    targetCGPA > 10 ||
    completedCredits < 0 ||
    remainingCredits <= 0
  ) {
    return null;
  }

  const totalCredits =
    completedCredits + remainingCredits;

  const requiredPoints =
    targetCGPA * totalCredits;

  const existingPoints =
    currentCGPA * completedCredits;

  return (
    (requiredPoints - existingPoints) /
    remainingCredits
  );
}

// MARKS STATISTICS

export function getMarksStatistics(
  subjects = [],
  marks = []
) {
  const performance = getSubjectPerformance(
    subjects,
    marks
  );

  const gradedSubjects = performance.filter(
    (subject) => subject.percentage !== null
  );

  const totalObtained = marks.reduce(
    (sum, mark) => sum + mark.obtainedMarks,
    0
  );

  const totalMaximum = marks.reduce(
    (sum, mark) => sum + mark.totalMarks,
    0
  );

  return {
    totalAssessments: marks.length,

    totalSubjects: subjects.length,

    gradedSubjects: gradedSubjects.length,

    passingSubjects: gradedSubjects.filter(
      (subject) => subject.gradePoint > 0
    ).length,

    averagePercentage: calculatePercentage(
      totalObtained,
      totalMaximum
    ),

    sgpa: calculateSGPA(performance),

    performance,
  };
}
