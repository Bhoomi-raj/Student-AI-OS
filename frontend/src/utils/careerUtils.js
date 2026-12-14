
export function clampPercentage(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) return 0;

  return Math.max(0, Math.min(100, number));
}

export function calculatePercentage(value, target) {
  if (!(Number(target) > 0)) return null;

  return Math.round(
    clampPercentage((Number(value) / Number(target)) * 100)
  );
}

export function getDSAStatistics(dsa = {}) {
  const baseline = dsa.baseline || {};

  const counts = {
    easy: Number(baseline.easy) || 0,
    medium: Number(baseline.medium) || 0,
    hard: Number(baseline.hard) || 0,
  };

  (dsa.problems || []).forEach((problem) => {
    if (
      problem.status === "solved" &&
      Object.hasOwn(counts, problem.difficulty)
    ) {
      counts[problem.difficulty]++;
    }
  });

  return {
    ...counts,
    total: counts.easy + counts.medium + counts.hard,
  };
}

export function getSkillStatistics(skills = []) {
  const averageProficiency = skills.length
    ? Math.round(
        skills.reduce(
          (sum, skill) =>
            sum + clampPercentage(skill.proficiency),
          0
        ) / skills.length
      )
    : null;

  return {
    total: skills.length,

    advanced: skills.filter(
      (skill) => skill.proficiency >= 80
    ).length,

    averageProficiency,
  };
}

export function getProjectStatistics(projects = []) {
  return {
    total: projects.length,

    completed: projects.filter(
      (project) => project.status === "completed"
    ).length,

    inProgress: projects.filter(
      (project) => project.status === "in_progress"
    ).length,
  };
}

export function getApplicationStatistics(
  applications = []
) {
  const statistics = {
    total: applications.length,
    applied: 0,
    assessment: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
    withdrawn: 0,
  };

  applications.forEach((application) => {
    if (
      application.status !== "total" &&
      Object.hasOwn(statistics, application.status)
    ) {
      statistics[application.status]++;
    }
  });

  return statistics;
}

export function calculateCareerReadiness(data = {}) {
  const settings = data.settings || {};

  const skills = getSkillStatistics(data.skills);
  const dsa = getDSAStatistics(data.dsa);
  const projects = getProjectStatistics(data.projects);

  const interviews = (data.interviews || []).filter(
    (interview) =>
      interview.status === "completed" &&
      interview.score != null &&
      Number.isFinite(Number(interview.score))
  );

  const interviewScore = interviews.length
    ? interviews.reduce(
        (sum, interview) =>
          sum + clampPercentage(interview.score),
        0
      ) / interviews.length
    : null;

  const factors = [
    {
      value: skills.averageProficiency,
      weight: 35,
    },
    {
      value: calculatePercentage(
        dsa.total,
        settings.targetDSAProblems
      ),
      weight: 30,
    },
    {
      value: calculatePercentage(
        projects.completed,
        settings.targetProjects
      ),
      weight: 25,
    },
    {
      value: interviewScore,
      weight: 10,
    },
  ];

  let weightedScore = 0;
  let totalWeight = 0;

  factors.forEach(({ value, weight }) => {
    if (value == null) return;

    weightedScore += value * weight;
    totalWeight += weight;
  });

  return totalWeight
    ? Math.round(weightedScore / totalWeight)
    : null;
}

export function getCareerStatistics(data = {}) {
  return {
    skills: getSkillStatistics(data.skills),
    dsa: getDSAStatistics(data.dsa),
    projects: getProjectStatistics(data.projects),
    applications: getApplicationStatistics(
      data.applications
    ),
    readiness: calculateCareerReadiness(data),
  };
}

export function generateCareerInsights(data = {}) {
  const insights = [];

  const stats = getCareerStatistics(data);

  const weakSkills = (data.skills || [])
    .filter((skill) => skill.proficiency < 60)
    .sort((a, b) => a.proficiency - b.proficiency);

  if (weakSkills.length) {
    insights.push({
      id: "skills",
      title: `Improve ${weakSkills[0].name}`,
      description:
        "Allocate dedicated learning and practical development time.",
      type: "warning",
      path: "/career/skills",
    });
  }

  const dsaTarget = data.settings?.targetDSAProblems;

  if (dsaTarget && stats.dsa.total < dsaTarget) {
    insights.push({
      id: "dsa",
      title: "Continue DSA practice",
      description:
        `${dsaTarget - stats.dsa.total} more problems to reach your current target.`,
      type: "info",
      path: "/career/dsa",
    });
  }

  if (stats.projects.inProgress > 0) {
    insights.push({
      id: "projects",
      title: "Complete your ongoing projects",
      description:
        "Prioritize implementation, testing, documentation and deployment.",
      type: "info",
      path: "/career/projects",
    });
  }

  if (!data.resumes?.length) {
    insights.push({
      id: "resume",
      title: "Prepare your resume",
      description:
        "Create a resume highlighting your technical skills and projects.",
      type: "warning",
      path: "/career/resume",
    });
  }

  if (stats.applications.interview > 0) {
    insights.push({
      id: "interviews",
      title: "Prepare for active interviews",
      description:
        "Revise technical fundamentals and practice mock interviews.",
      type: "info",
      path: "/career/interviews",
    });
  }

  return insights;
}
