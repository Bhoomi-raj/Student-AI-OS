export const weekDays = [
  { label: "Monday", short: "Mon", value: "monday" },
  { label: "Tuesday", short: "Tue", value: "tuesday" },
  { label: "Wednesday", short: "Wed", value: "wednesday" },
  { label: "Thursday", short: "Thu", value: "thursday" },
  { label: "Friday", short: "Fri", value: "friday" },
  { label: "Saturday", short: "Sat", value: "saturday" },
  { label: "Sunday", short: "Sun", value: "sunday" },
];

export const classTypes = [
  { label: "Lecture", value: "lecture" },
  { label: "Practical", value: "practical" },
  { label: "Tutorial", value: "tutorial" },
  { label: "Seminar", value: "seminar" },
];

export const initialTimetableForm = {
  subjectId: "",
  day: "monday",
  startTime: "09:00",
  endTime: "10:00",
  room: "",
  type: "lecture",
};