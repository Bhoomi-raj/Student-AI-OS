export function mapStudentSkill(item) {
  return {
    id: item.student_skill_id,
    skillId: item.skill_id,

    name: item.skill?.skill_name ?? "",
    category: item.skill?.category ?? "other",

    proficiency: Number(
      item.progress_percentage ?? 0
    ),

    targetProficiency: item.is_target_skill
      ? 100
      : null,

    proficiencyLevel: item.proficiency_level,

    experienceMonths: item.experience_months ?? 0,

    confidenceRating: item.confidence_rating,

    status: item.status,

    isTargetSkill: item.is_target_skill,

    description: item.notes ?? "",

    lastPracticedAt: item.last_practiced_at,

    createdAt: item.created_at,
    updatedAt: item.updated_at,
  };
}

export function mapProject(item) {
  return {
    id: item.project_id,

    title: item.title,
    description: item.description ?? "",

    category: item.project_type,

    status: item.status,

    techStack: item.technology_stack ?? [],

    githubUrl: item.github_url ?? "",
    liveUrl: item.deployment_url ?? "",

    documentationUrl:
      item.documentation_url ?? "",

    startDate: item.start_date ?? "",
    endDate: item.target_date ?? "",

    progress: Number(
      item.progress_percentage ?? 0
    ),

    featured: Boolean(
      item.is_portfolio_project
    ),

    milestones: [],

    completedAt: item.completed_at,
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  };
}

export function mapCareerGoal(item) {
  return {
    id: item.career_goal_id,

    title: item.title,
    description: item.description ?? "",

    targetRole: item.target_role,
    targetCompany: item.target_company,

    preferredLocation: item.preferred_location,

    employmentType: item.employment_type,

    expectedAnnualSalary:
      item.expected_annual_salary,

    expectedMonthlyStipend:
      item.expected_monthly_stipend,

    currency: item.currency,

    targetDate: item.target_date,

    priority: item.priority,
    status: item.status,

    achievedAt: item.achieved_at,
  };
}

export function mapResource(item) {
  return {
    id: item.resource_id,

    skillId: item.skill_id,

    title: item.title,
    description: item.description ?? "",

    type: item.resource_type,

    url: item.resource_url,

    difficulty: item.difficulty_level,

    estimatedHours: item.estimated_hours,

    isFree: item.is_free,
    bookmarked: item.is_bookmarked,

    progress: Number(
      item.progress_percentage ?? 0
    ),

    status: item.status,

    notes: item.notes ?? "",
  };
}

export function mapRoadmapStep(item) {
  return {
    id: item.step_id,
    roadmapId: item.roadmap_id,
    skillId: item.skill_id,

    title: item.title,
    description: item.description ?? "",

    stepNumber: item.step_number,

    estimatedHours: item.estimated_hours,

    startDate: item.start_date,
    targetDate: item.target_date,

    priority: item.priority,
    status: item.status,

    completedAt: item.completed_at,
  };
}

export function mapRoadmap(item) {
  return {
    id: item.roadmap_id,

    careerGoalId: item.career_goal_id,

    title: item.title,
    description: item.description ?? "",

    difficulty: item.difficulty_level,

    startDate: item.start_date,
    targetDate: item.target_date,

    generatedBy: item.generated_by,

    status: item.status,

    steps: (item.steps ?? [])
      .map(mapRoadmapStep),

    completedAt: item.completed_at,

    createdAt: item.created_at,
    updatedAt: item.updated_at,
  };
}