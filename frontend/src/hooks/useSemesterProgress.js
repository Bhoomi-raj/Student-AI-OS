
import useAcademic from "./useAcademic";

const DAY_MS = 24 * 60 * 60 * 1000;

function getDateValue(value) {
  if (!value) return NaN;

  const [year, month, day] = String(value)
    .slice(0, 10)
    .split("-")
    .map(Number);

  return Date.UTC(year, month - 1, day);
}

export default function useSemesterProgress() {
  const {
    semesters,
    semestersLoading,
    error,
  } = useAcademic();

  const activeSemester = (semesters ?? []).find(
    (semester) => semester.status === "active"
  ) ?? null;

  const today = new Date();

  const todayValue = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const start = getDateValue(
    activeSemester?.startDate
  );

  const end = getDateValue(
    activeSemester?.endDate
  );

  const validDates =
    Number.isFinite(start) &&
    Number.isFinite(end) &&
    end >= start;

  let totalWeeks = 0;
  let currentWeek = 0;
  let progress = 0;

  if (validDates) {
    const totalDays =
      Math.floor((end - start) / DAY_MS) + 1;

    const elapsedDays = Math.max(
      0,
      Math.min(
        totalDays,
        Math.floor((todayValue - start) / DAY_MS)
      )
    );

    totalWeeks = Math.ceil(totalDays / 7);

    currentWeek =
      todayValue < start
        ? 0
        : Math.min(
            totalWeeks,
            Math.floor(elapsedDays / 7) + 1
          );

    progress =
      todayValue >= end
        ? 100
        : Math.round(
            (elapsedDays / totalDays) * 100
          );
  }

  return {
    activeSemester,
    semesterNumber: activeSemester?.number ?? null,
    currentWeek,
    totalWeeks,
    progress,
    validDates,
    loading: semestersLoading,
    error,
  };
}
