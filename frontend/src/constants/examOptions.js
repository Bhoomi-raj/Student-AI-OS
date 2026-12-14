export const examTypes = [
  { label: "Mid Semester", value: "Mid Semester" },
  { label: "End Semester", value: "End Semester" },
  { label: "Class Test", value: "Class Test" },
  { label: "Practical", value: "Practical" },
  { label: "Viva", value: "Viva" },
  { label: "Quiz", value: "Quiz" },
];

export const examStatuses = [
  { label: "Upcoming", value: "upcoming" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

export const initialExamForm = {
  subjectId: "",
  type: "Mid Semester",
  date: "",
  startTime: "10:00",
  endTime: "12:00",
  room: "",
  totalMarks: 50,
  preparation: 0,
  status: "upcoming",
  syllabus: "",
};