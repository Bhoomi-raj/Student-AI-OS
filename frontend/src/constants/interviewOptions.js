
export const interviewCategories = [
  { label: "Data Structures & Algorithms", value: "dsa" },
  { label: "Object-Oriented Programming", value: "oop" },
  { label: "Database Management", value: "dbms" },
  { label: "Operating Systems", value: "os" },
  { label: "Computer Networks", value: "cn" },
  { label: "System Design", value: "system_design" },
  { label: "HR & Behavioral", value: "hr" },
];

export const interviewDifficulties = [
  { label: "Easy", value: "easy" },
  { label: "Medium", value: "medium" },
  { label: "Hard", value: "hard" },
];

export const preparationStatuses = [
  { label: "Not Started", value: "not_started" },
  { label: "Learning", value: "learning" },
  { label: "Prepared", value: "prepared" },
];

export const interviewDifficultyVariants = {
  easy: "success",
  medium: "warning",
  hard: "danger",
};

export const preparationStatusVariants = {
  not_started: "neutral",
  learning: "warning",
  prepared: "success",
};

export const interviewCategoryColors = {
  dsa: "#2563EB",
  oop: "#7C3AED",
  dbms: "#059669",
  os: "#D97706",
  cn: "#0891B2",
  system_design: "#DB2777",
  hr: "#64748B",
};

export const mockQuestionCounts = [
  { label: "5 Questions", value: "5" },
  { label: "10 Questions", value: "10" },
  { label: "15 Questions", value: "15" },
  { label: "20 Questions", value: "20" },
];

export const initialMockInterviewForm = {
  title: "Mock Interview",
  category: "all",
  difficulty: "all",
  questionCount: "5",
};

export const answerRatings = [
  { value: 0, label: "Unable to answer" },
  { value: 1, label: "Very limited understanding" },
  { value: 2, label: "Partially correct" },
  { value: 3, label: "Mostly correct" },
  { value: 4, label: "Correct and clear" },
  { value: 5, label: "Excellent explanation" },
];
