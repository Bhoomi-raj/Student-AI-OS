
function clamp(value) {
  return Math.min(100, Math.max(0, value));
}

export function getCareerIntelligence(context) {
  if (!context) return null;

  const skills = context.skills || [];

  const skillGaps = skills
    .map((skill) => {
      const current = Number(skill.proficiency) || 0;

      const target =
        Number(skill.targetProficiency) || 0;

      return {
        name: skill.name,
        current,
        target,
        gap: Math.max(0, target - current),
      };
    })
    .filter((skill) => skill.gap > 0)
    .sort((a, b) => b.gap - a.gap);

  const assessedSkills = skills.filter(
    (skill) => Number(skill.targetProficiency) > 0
  );

  const skillScore = assessedSkills.length
    ? Math.round(
        assessedSkills.reduce(
          (sum, skill) =>
            sum +
            clamp(
              (Number(skill.proficiency) || 0) /
                Number(skill.targetProficiency) *
                100
            ),
          0
        ) / assessedSkills.length
      )
    : null;

  const dsaSolved = Number(context.dsaSolved) || 0;
  const dsaTarget = Number(context.dsaTarget) || 0;

  const dsaScore = dsaTarget > 0
    ? Math.round(clamp(dsaSolved / dsaTarget * 100))
    : null;

  const totalProjects =
    Number(context.totalProjects) || 0;

  const completedProjects =
    Number(context.completedProjects) || 0;

  const projectScore = totalProjects > 0
    ? Math.round(
        clamp(completedProjects / totalProjects * 100)
      )
    : null;

  const factors = [
    {
      label: "Skills",
      score: skillScore,
      weight: 40,
    },
    {
      label: "DSA",
      score: dsaScore,
      weight: 35,
    },
    {
      label: "Projects",
      score: projectScore,
      weight: 25,
    },
  ];

  const availableFactors = factors.filter(
    (factor) => factor.score !== null
  );

  const totalWeight = availableFactors.reduce(
    (sum, factor) => sum + factor.weight,
    0
  );

  const readiness = totalWeight
    ? Math.round(
        availableFactors.reduce(
          (sum, factor) =>
            sum + factor.score * factor.weight,
          0
        ) / totalWeight
      )
    : null;

  const weakTopics = (
    context.weakDSATopics || []
  ).map((topic) =>
    typeof topic === "string"
      ? { name: topic, progress: null }
      : topic
  );

  const recommendations = [];

  // Skill recommendations

  skillGaps.slice(0, 3).forEach((skill) => {
    recommendations.push({
      category: "Skills",
      priority: skill.gap >= 25 ? "high" : "medium",
      title: `Improve ${skill.name}`,
      description:
        `Current proficiency: ${skill.current}%. ` +
        `Target: ${skill.target}%. ` +
        `Focus on practical exercises and projects.`,
    });
  });

  // DSA recommendations

  if (dsaTarget > dsaSolved) {
    recommendations.push({
      category: "DSA",
      priority: "high",
      title: "Improve DSA consistency",
      description:
        `${dsaTarget - dsaSolved} problems remain ` +
        `to reach your target. Practice regularly ` +
        `and revise previously solved problems.`,
    });
  }

  weakTopics.slice(0, 3).forEach((topic) => {
    recommendations.push({
      category: "DSA",
      priority: "medium",
      title: `Practice ${topic.name}`,
      description:
        "Revise fundamentals and solve progressively " +
        "more difficult problems.",
    });
  });

  // Project recommendations

  const ongoingProjects =
    context.ongoingProjects || [];

  ongoingProjects.slice(0, 3).forEach((project) => {
    recommendations.push({
      category: "Projects",
      priority: "high",
      title: `Complete ${project.title}`,
      description:
        `Current progress: ${project.progress ?? 0}%. ` +
        `Finish core functionality, testing, ` +
        `documentation and deployment.`,
    });
  });

  if (totalProjects === 0) {
    recommendations.push({
      category: "Projects",
      priority: "high",
      title: "Build a portfolio project",
      description:
        "Create an end-to-end project aligned " +
        "with your target role.",
    });
  }

  // Application recommendations

  const totalApplications =
    Number(context.totalApplications) || 0;

  const activeApplications =
    Number(context.activeApplications) || 0;

  if (activeApplications === 0) {
    recommendations.push({
      category: "Applications",
      priority: "high",
      title: "Start applying for opportunities",
      description:
        "Find suitable openings, tailor your resume " +
        "and track applications.",
    });
  } else {
    recommendations.push({
      category: "Applications",
      priority: "medium",
      title: "Review active applications",
      description:
        `You have ${activeApplications} active ` +
        `applications. Prepare for assessments ` +
        `and interviews.`,
    });
  }

  const priorityOrder = {
    high: 0,
    medium: 1,
    low: 2,
  };

  recommendations.sort(
    (a, b) =>
      priorityOrder[a.priority] -
      priorityOrder[b.priority]
  );

  return {
    targetRole:
      context.targetRole || "Not specified",

    targetOpportunity:
      context.targetOpportunity || "Not specified",

    readiness,
    coverage: totalWeight,
    factors,
    skillGaps,
    weakTopics,

    dsaSolved,
    dsaTarget,

    remainingDSA: Math.max(
      0,
      dsaTarget - dsaSolved
    ),

    totalProjects,
    completedProjects,
    ongoingProjects,

    totalApplications,
    activeApplications,

    recommendations,
  };
}

// GENERATE CAREER CHAT RESPONSE

export function generateAICareerResponse(
  message,
  context
) {
  const career = context?.career;

  if (!career) {
    return (
      "Career context is disabled or unavailable. " +
      "Enable Career Data from Student Context."
    );
  }

  const analysis = getCareerIntelligence(career);

  const query = message.toLowerCase();

  // SKILL GAP ANALYSIS

  if (/skill|technology|technologies/.test(query)) {
    const gaps = analysis.skillGaps
      .map(
        (skill, index) =>
          `${index + 1}. ${skill.name}\n` +
          `Current: ${skill.current}%\n` +
          `Target: ${skill.target}%\n` +
          `Skill gap: ${skill.gap}%`
      )
      .join("\n\n");

    return `Skill Gap Analysis

Target role: ${analysis.targetRole}

${gaps || "No skill gaps identified in available records."}

Prioritize the largest skill gaps and apply your learning through practical projects.`;
  }

  // DSA MENTOR

  if (/dsa|coding|leetcode|algorithm/.test(query)) {
    const topics = analysis.weakTopics
      .map(
        (topic) => `• ${topic.name}`
      )
      .join("\n");

    return `DSA Preparation Analysis

Problems solved: ${analysis.dsaSolved}
Target: ${analysis.dsaTarget}
Remaining: ${analysis.remainingDSA}

Topics requiring attention:

${topics || "No weak topics identified in recorded data."}

Recommended strategy:
1. Revise weak topics.
2. Solve problems without immediately checking hints.
3. Review previously incorrect solutions.
4. Practice timed coding assessments.
5. Track your weekly progress.`;
  }

  // PROJECT ADVISOR

  if (/project|portfolio/.test(query)) {
    const projects = analysis.ongoingProjects
      .map(
        (project) =>
          `• ${project.title}: ${project.progress ?? 0}% complete`
      )
      .join("\n");

    return `Project Portfolio Analysis

Total projects: ${analysis.totalProjects}
Completed projects: ${analysis.completedProjects}

Ongoing projects:

${projects || "No ongoing projects recorded."}

Recommended improvements:
1. Complete existing projects.
2. Add clear GitHub documentation.
3. Implement meaningful tests.
4. Deploy a working version where possible.
5. Explain technical decisions and measurable outcomes in your resume.`;
  }

  // APPLICATION ADVISOR

  if (/application|internship|job|interview/.test(query)) {
    return `Career Opportunity Analysis

Target role: ${analysis.targetRole}
Target opportunity: ${analysis.targetOpportunity}

Total applications: ${analysis.totalApplications}
Active applications: ${analysis.activeApplications}

Recommended strategy:
1. Identify opportunities matching your eligibility.
2. Tailor your resume for each target role.
3. Maintain an application tracker.
4. Prepare DSA and core computer science subjects.
5. Practice project explanations and mock interviews.

Your application records do not determine your probability of receiving an offer.`;
  }

  // GENERAL CAREER ACTION PLAN

  const recommendations = analysis.recommendations
    .map(
      (item, index) =>
        `${index + 1}. ${item.title}\n` +
        `${item.description}`
    )
    .join("\n\n");

  return `Personalized Career Action Plan

Target role: ${analysis.targetRole}

Preparation score: ${
    analysis.readiness === null
      ? "Unavailable"
      : `${analysis.readiness}%`
  }

Assessment coverage: ${analysis.coverage}%

${recommendations || "Add career records to receive personalized recommendations."}

This score measures recorded preparation progress, not hiring probability.`;
}
