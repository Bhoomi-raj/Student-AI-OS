export const subjectTypes = [
  { label: "Theory", value: "theory" },
  { label: "Practical", value: "practical" },
  { label: "Elective", value: "elective" },
  { label: "Project", value: "project" },
];

export const subjectColors = [
  "#2563EB",
  "#059669",
  "#D97706",
  "#7C3AED",
  "#DC2626",
  "#0284C7",
  "#DB2777",
  "#475569",
];

export const initialSubjectForm = {
  name: "",
  code: "",
  faculty: "",
  credits: 3,
  type: "theory",
  color: "#2563EB",
};