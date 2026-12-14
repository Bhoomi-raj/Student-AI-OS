export const semesterStatuses = [
  { label: "Upcoming", value: "upcoming" },
  { label: "Active", value: "active" },
  { label: "Completed", value: "completed" },
];

export const semesterNumbers = Array.from(
  { length: 12 },
  (_, index) => ({
    label: `Semester ${index + 1}`,
    value: index + 1,
  })
);

export const initialSemesterForm = {
  number: "",
  academicYear: "",
};