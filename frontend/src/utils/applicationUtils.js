
import { getLocalDate } from "./attendanceUtils";

import {
  applicationStatuses,
} from "../constants/applicationOptions";

export function getApplicationStatusLabel(status) {
  return applicationStatuses.find(
    (item) => item.value === status
  )?.label || status;
}

export function isApplicationClosed(application) {
  return [
    "accepted",
    "rejected",
    "withdrawn",
  ].includes(application.status);
}

export function getDaysRemaining(date) {
  if (!date) return null;

  const today = Date.parse(
    `${getLocalDate()}T00:00:00Z`
  );

  const target = Date.parse(
    `${date}T00:00:00Z`
  );

  return Math.round(
    (target - today) / 86400000
  );
}

export function getApplicationStatistics(
  applications = []
) {
  const total = applications.length;

  const counts = Object.fromEntries(
    applicationStatuses.map(
      ({ value }) => [
        value,
        applications.filter(
          (item) => item.status === value
        ).length,
      ]
    )
  );

  const submitted = applications.filter(
    (item) => Boolean(item.appliedDate)
  );

  const offers = counts.offer + counts.accepted;

  const today = getLocalDate();

  return {
    total,
    ...counts,

    offers,

    active: applications.filter(
      (item) => !isApplicationClosed(item)
    ).length,

    submitted: submitted.length,

    offerRate: submitted.length
      ? Math.round(
          submitted.filter(
            (item) =>
              ["offer", "accepted"].includes(item.status)
          ).length / submitted.length * 100
        )
      : 0,

    upcomingInterviews: applications.filter(
      (item) =>
        item.status === "interview" &&
        item.interviewDate &&
        item.interviewDate >= today
    ).length,

    upcomingDeadlines: applications.filter(
      (item) =>
        item.status === "saved" &&
        item.deadline &&
        getDaysRemaining(item.deadline) >= 0 &&
        getDaysRemaining(item.deadline) <= 7
    ).length,

    followUpsDue: applications.filter(
      (item) =>
        !isApplicationClosed(item) &&
        item.followUpDate &&
        item.followUpDate <= today
    ).length,

    pipeline: applicationStatuses.map(
      ({ label, value }) => ({
        label,
        status: value,
        count: counts[value],
      })
    ),
  };
}

export function filterApplications(
  applications = [],
  filters = {}
) {
  const search = (filters.search || "")
    .trim()
    .toLowerCase();

  return applications.filter((item) => {
    const searchable = [
      item.company,
      item.role,
      item.location,
    ].join(" ").toLowerCase();

    return (
      (!search || searchable.includes(search)) &&
      (
        !filters.status ||
        filters.status === "all" ||
        item.status === filters.status
      ) &&
      (
        !filters.type ||
        filters.type === "all" ||
        item.type === filters.type
      ) &&
      (
        !filters.workMode ||
        filters.workMode === "all" ||
        item.workMode === filters.workMode
      )
    );
  });
}

export function sortApplications(applications = []) {
  return [...applications].sort(
    (a, b) =>
      (b.updatedAt || b.createdAt || "")
        .localeCompare(
          a.updatedAt || a.createdAt || ""
        ) ||
      b.id - a.id
  );
}
