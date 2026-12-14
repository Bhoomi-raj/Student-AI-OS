export const academicAIThresholds = {
  attendanceWarningMargin: 5,
  weakSubjectPercentage: 50,
  averageSubjectPercentage: 70,
  urgentExamDays: 3,
  upcomingExamDays: 7,
  lowPreparation: 40,
  mediumPreparation: 70,
  maximumSGPA: 10,
};

export const academicRiskLevels = {
  high: {
    label: "High Risk",
    variant: "danger",
  },
  medium: {
    label: "Needs Attention",
    variant: "warning",
  },
  low: {
    label: "Low Risk",
    variant: "success",
  },
};

export const academicAIPrompts = [
  "How can I improve my attendance?",
  "Which subjects are my weakest?",
  "Which exam should I prepare for first?",
  "Analyze my academic risks.",
  "Give me academic improvement recommendations.",
];