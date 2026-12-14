
import {
  careerAnalyticsWeights,
  careerFactorLabels,
  careerFactorPaths,
  applicationStageColors,
  difficultyColors,
} from "../constants/careerAnalyticsOptions";

import {
  getDSAStatistics,
} from "./careerUtils";

import {
  getPortfolioStatistics,
} from "./projectUtils";

import {
  getRoadmapProgress,
  getRoadmapStatus,
} from "./roadmapUtils";

function clamp(value) {
  const number = Number(value);

  return Number.isFinite(number)
    ? Math.min(100, Math.max(0, number))
    : 0;
}

function average(values) {
  if (!values.length) return null;

  return Math.round(
    values.reduce((sum, value) => sum + value, 0)
      / values.length
  );
}

function percentage(value, target) {
  if (!(Number(target) > 0)) return null;

  return clamp(
    Math.round(Number(value) / Number(target) * 100)
  );
}

export function getCareerRating(score) {
  if (score === null) {
    return {
      label: "Not assessed",
      variant: "neutral",
    };
  }

  if (score >= 90) {
    return {
      label: "Highly Prepared",
      variant: "success",
    };
  }

  if (score >= 80) {
    return {
      label: "Strong Preparation",
      variant: "success",
    };
  }

  if (score >= 60) {
    return {
      label: "Developing",
      variant: "primary",
    };
  }

  if (score >= 40) {
    return {
      label: "Building Foundations",
      variant: "warning",
    };
  }

  return {
    label: "Getting Started",
    variant: "neutral",
  };
}

export function getSkillAnalytics(skills = []) {
  const records = skills.map((skill) => {
    const current = clamp(skill.proficiency);

    const target = clamp(
      skill.targetProficiency ?? 80
    );

    return {
      id: skill.id,
      name: skill.name,
      current,
      target,
      gap: Math.max(0, target - current),
    };
  });

  return {
    total: records.length,

    averageProficiency: average(
      records.map((item) => item.current)
    ),

    averageGap: average(
      records.map((item) => item.gap)
    ),

    targetsAchieved: records.filter(
      (item) => item.gap === 0
    ).length,

    advanced: records.filter(
      (item) => item.current >= 80
    ).length,

    records: records.sort(
      (a, b) => b.gap - a.gap
    ),
  };
}

export function getDSAAnalytics(
  dsa = {},
  target = 500
) {
  const statistics = getDSAStatistics(dsa);

  const topics = (dsa.topics || []).map(
    (topic) => ({
      name: topic.name,
      progress: clamp(topic.progress),
    })
  );

  return {
    ...statistics,

    target,

    targetProgress: percentage(
      statistics.total,
      target
    ),

    remaining: Math.max(
      0,
      target - statistics.total
    ),

    distribution: [
      {
        name: "Easy",
        value: statistics.easy,
        color: difficultyColors.easy,
      },
      {
        name: "Medium",
        value: statistics.medium,
        color: difficultyColors.medium,
      },
      {
        name: "Hard",
        value: statistics.hard,
        color: difficultyColors.hard,
      },
    ],

    topics,

    weakTopics: topics
      .filter((topic) => topic.progress < 60)
      .sort((a, b) => a.progress - b.progress),
  };
}

export function getApplicationAnalytics(
  applications = []
) {
  const stages = [
    "saved",
    "applied",
    "assessment",
    "interview",
    "offer",
    "rejected",
    "withdrawn",
  ];

  const distribution = stages.map((stage) => ({
    name:
      stage.charAt(0).toUpperCase() +
      stage.slice(1),

    status: stage,

    value: applications.filter(
      (item) => item.status === stage
    ).length,

    color: applicationStageColors[stage],
  }));

  const submitted = applications.filter(
    (item) =>
      stages.includes(item.status) &&
      item.status !== "saved"
  );

  const offers = applications.filter(
    (item) => item.status === "offer"
  ).length;

  const active = applications.filter(
    (item) =>
      ["applied", "assessment", "interview"]
        .includes(item.status)
  ).length;

  const companies = new Set(
    applications
      .map((item) =>
        item.company?.trim().toLowerCase()
      )
      .filter(Boolean)
  );

  return {
    total: applications.length,
    submitted: submitted.length,
    companies: companies.size,
    active,
    offers,

    offerShare: submitted.length
      ? percentage(offers, submitted.length)
      : null,

    distribution,
  };
}

export function getInterviewAnalytics(
  interviews = []
) {
  const completed = interviews.filter(
    (item) => item.status === "completed"
  );

  const scored = completed
    .map((item) => {
      if (
        item.score === null ||
        item.score === undefined ||
        item.score === ""
      ) {
        return null;
      }

      const score = Number(item.score);
      const maximum = Number(item.maxScore ?? 100);

      if (
        !Number.isFinite(score) ||
        maximum <= 0 ||
        score < 0 ||
        score > maximum
      ) {
        return null;
      }

      return percentage(score, maximum);
    })
    .filter((score) => score !== null);

  return {
    total: interviews.length,
    completed: completed.length,

    scheduled: interviews.filter(
      (item) => item.status === "scheduled"
    ).length,

    averageScore: average(scored),

    bestScore: scored.length
      ? Math.max(...scored)
      : null,

    scoredCount: scored.length,
  };
}

export function getResumeAnalytics(
  resumes = []
) {
  const scored = resumes
    .map((resume) => resume.readinessScore)
    .filter(
      (score) =>
        score !== null &&
        score !== undefined &&
        score !== "" &&
        Number.isFinite(Number(score))
    )
    .map(clamp);

  return {
    total: resumes.length,

    averageScore: average(scored),

    bestScore: scored.length
      ? Math.max(...scored)
      : null,
  };
}

export function getRoadmapAnalytics(
  roadmaps = []
) {
  const records = roadmaps.map((roadmap) => ({
    id: roadmap.id,
    title: roadmap.title,
    status: getRoadmapStatus(roadmap),
    progress: getRoadmapProgress(roadmap),
  }));

  return {
    total: records.length,

    completed: records.filter(
      (item) => item.status === "completed"
    ).length,

    active: records.filter(
      (item) => item.status === "active"
    ).length,

    averageProgress: average(
      records.map((item) => item.progress)
    ),

    records,
  };
}

export function calculateAnalyticsReadiness(
  scores
) {
  const factors = Object.entries(
    careerAnalyticsWeights
  ).map(([key, weight]) => ({
    key,
    label: careerFactorLabels[key],
    path: careerFactorPaths[key],
    weight,

    score:
      scores[key] === null ||
      scores[key] === undefined
        ? null
        : clamp(scores[key]),
  }));

  const assessed = factors.filter(
    (factor) => factor.score !== null
  );

  const assessedWeight = assessed.reduce(
    (sum, factor) => sum + factor.weight,
    0
  );

  const weightedScore = assessed.reduce(
    (sum, factor) =>
      sum + factor.score * factor.weight,
    0
  );

  const score = assessedWeight
    ? Math.round(weightedScore / assessedWeight)
    : null;

  return {
    score,
    coverage: assessedWeight,
    assessedFactors: assessed.length,
    totalFactors: factors.length,
    rating: getCareerRating(score),
    factors,
  };
}

export function getCareerAnalytics(data = {}) {
  const settings = data.settings || {};

  const skills = getSkillAnalytics(
    data.skills || []
  );

  const dsa = getDSAAnalytics(
    data.dsa || {},
    settings.targetDSAProblems ?? 500
  );

  const projects = getPortfolioStatistics(
    data.projects || []
  );

  const applications = getApplicationAnalytics(
    data.applications || []
  );

  const interviews = getInterviewAnalytics(
    data.interviews || []
  );

  const resume = getResumeAnalytics(
    data.resumes || []
  );

  const roadmap = getRoadmapAnalytics(
    data.roadmaps || []
  );

  const readiness = calculateAnalyticsReadiness({
    skills: skills.averageProficiency,

    dsa: dsa.targetProgress,

    projects: percentage(
      projects.completed,
      settings.targetProjects ?? 5
    ),

    interviews: interviews.averageScore,

    resume: resume.bestScore,

    roadmap: roadmap.averageProgress,
  });

  return {
    settings,
    skills,
    dsa,
    projects,
    applications,
    interviews,
    resume,
    roadmap,
    readiness,
  };
}

export function generateCareerRecommendations(
  analytics
) {
  const recommendations = [];

  const largestGap = analytics.skills.records.find(
    (skill) => skill.gap >= 20
  );

  if (largestGap) {
    recommendations.push({
      id: "skill-gap",
      title: `Improve ${largestGap.name}`,
      description:
        `Your proficiency is ${largestGap.current}%. Your target is ${largestGap.target}%.`,
      priority: "high",
      path: "/career/skills",
    });
  }

  if (analytics.dsa.remaining > 0) {
    recommendations.push({
      id: "dsa-target",
      title: "Continue DSA preparation",
      description:
        `Solve ${analytics.dsa.remaining} more problems to reach your current target.`,
      priority: "medium",
      path: "/career/dsa",
    });
  }

  const weakTopic = analytics.dsa.weakTopics[0];

  if (weakTopic) {
    recommendations.push({
      id: "dsa-topic",
      title: `Practice ${weakTopic.name}`,
      description:
        `Your recorded topic mastery is ${weakTopic.progress}%.`,
      priority: "high",
      path: "/career/dsa",
    });
  }

  if (analytics.projects.inProgress > 0) {
    recommendations.push({
      id: "projects",
      title: "Complete ongoing projects",
      description:
        `You have ${analytics.projects.inProgress} projects in progress.`,
      priority: "medium",
      path: "/career/projects",
    });
  }

  if (!analytics.resume.total) {
    recommendations.push({
      id: "resume",
      title: "Prepare your resume",
      description:
        "Create a resume highlighting your skills, projects and achievements.",
      priority: "high",
      path: "/career/resume",
    });
  }

  if (analytics.interviews.averageScore === null) {
    recommendations.push({
      id: "interview",
      title: "Assess your interview preparation",
      description:
        "Complete and score a mock interview to establish a baseline.",
      priority: "medium",
      path: "/career/interviews",
    });
  }

  if (!analytics.roadmap.total) {
    recommendations.push({
      id: "roadmap",
      title: "Create a career roadmap",
      description:
        "Build a structured learning plan for your target role.",
      priority: "medium",
      path: "/career/roadmap",
    });
  }

  if (!analytics.applications.submitted) {
    recommendations.push({
      id: "applications",
      title: "Track relevant opportunities",
      description:
        "Start tracking eligible internships and job applications.",
      priority: "medium",
      path: "/career/applications",
    });
  }

  const order = {
    high: 0,
    medium: 1,
    low: 2,
  };

  return recommendations.sort(
    (a, b) => order[a.priority] - order[b.priority]
  );
}
