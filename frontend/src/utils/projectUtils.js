
import {
  projectCategories,
  projectStatuses,
} from "../constants/projectOptions";

export function getProjectProgress(project) {
  const milestones = project.milestones || [];

  if (milestones.length) {
    const completed = milestones.filter(
      (milestone) => milestone.completed
    ).length;

    return Math.round(
      completed / milestones.length * 100
    );
  }

  if (project.status === "completed") return 100;

  return Math.max(
    0,
    Math.min(100, Number(project.progress) || 0)
  );
}

export function getProjectCategoryLabel(category) {
  return projectCategories.find(
    (item) => item.value === category
  )?.label || "Other";
}

export function getProjectStatusLabel(status) {
  return projectStatuses.find(
    (item) => item.value === status
  )?.label || status;
}

export function getProjectReadiness(project) {
  const checks = [
    {
      label: "Project completed",
      completed: project.status === "completed",
      weight: 30,
    },
    {
      label: "Detailed description",
      completed: (project.description || "").trim().length >= 50,
      weight: 20,
    },
    {
      label: "Technology stack added",
      completed: (project.techStack || []).length > 0,
      weight: 15,
    },
    {
      label: "Repository available",
      completed: Boolean(project.githubUrl),
      weight: 20,
    },
    {
      label: "Live demo available",
      completed: Boolean(project.liveUrl),
      weight: 15,
    },
  ];

  return {
    checks,
    score: checks.reduce(
      (sum, check) =>
        sum + (check.completed ? check.weight : 0),
      0
    ),
  };
}

export function getPortfolioStatistics(projects = []) {
  const total = projects.length;

  return {
    total,

    completed: projects.filter(
      (project) => project.status === "completed"
    ).length,

    inProgress: projects.filter(
      (project) => project.status === "in_progress"
    ).length,

    planned: projects.filter(
      (project) => project.status === "planned"
    ).length,

    onHold: projects.filter(
      (project) => project.status === "on_hold"
    ).length,

    featured: projects.filter(
      (project) => project.featured
    ).length,

    averageProgress: total
      ? Math.round(
          projects.reduce(
            (sum, project) =>
              sum + getProjectProgress(project),
            0
          ) / total
        )
      : 0,

    readiness: total
      ? Math.round(
          projects.reduce(
            (sum, project) =>
              sum + getProjectReadiness(project).score,
            0
          ) / total
        )
      : 0,
  };
}

export function filterProjects(
  projects = [],
  filters = {}
) {
  const search = (filters.search || "")
    .trim()
    .toLowerCase();

  return projects.filter((project) => {
    const searchable = [
      project.title,
      project.description,
      ...(project.techStack || []),
    ].join(" ").toLowerCase();

    return (
      (!search || searchable.includes(search)) &&
      (
        !filters.category ||
        filters.category === "all" ||
        project.category === filters.category
      ) &&
      (
        !filters.status ||
        filters.status === "all" ||
        project.status === filters.status
      ) &&
      (!filters.featured || project.featured)
    );
  });
}

export function sortProjects(
  projects = [],
  sortBy = "recent"
) {
  return [...projects].sort((a, b) => {
    switch (sortBy) {
      case "progress":
        return getProjectProgress(b) -
          getProjectProgress(a);

      case "lowest":
        return getProjectProgress(a) -
          getProjectProgress(b);

      case "name":
        return a.title.localeCompare(b.title);

      default:
        return (
          (b.updatedAt || b.createdAt || "")
            .localeCompare(
              a.updatedAt || a.createdAt || ""
            ) ||
          b.id - a.id
        );
    }
  });
}
