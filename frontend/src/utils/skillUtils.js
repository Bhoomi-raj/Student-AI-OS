
import {
  skillCategories,
  skillCategoryColors,
} from "../constants/skillOptions";

export function getSkillLevel(proficiency) {
  const value = Number(proficiency) || 0;

  if (value >= 95) return "expert";
  if (value >= 80) return "advanced";
  if (value >= 50) return "intermediate";
  if (value >= 25) return "basic";

  return "beginner";
}

export function getSkillGap(skill) {
  return Math.max(
    0,
    Number(skill.targetProficiency) -
      Number(skill.proficiency)
  );
}

export function getSkillCategoryLabel(category) {
  return (
    skillCategories.find(
      (item) => item.value === category
    )?.label || "Other"
  );
}

export function getSkillManagementStatistics(
  skills = []
) {
  const total = skills.length;

  const averageProficiency = total
    ? Math.round(
        skills.reduce(
          (sum, skill) =>
            sum + Number(skill.proficiency),
          0
        ) / total
      )
    : 0;

  const averageGap = total
    ? Math.round(
        skills.reduce(
          (sum, skill) => sum + getSkillGap(skill),
          0
        ) / total
      )
    : 0;

  return {
    total,
    averageProficiency,
    averageGap,

    advanced: skills.filter(
      (skill) => skill.proficiency >= 80
    ).length,

    targetsAchieved: skills.filter(
      (skill) => getSkillGap(skill) === 0
    ).length,

    needsImprovement: skills.filter(
      (skill) => getSkillGap(skill) >= 20
    ).length,
  };
}

export function filterSkills(
  skills = [],
  filters = {}
) {
  const search = (filters.search || "")
    .trim()
    .toLowerCase();

  return skills.filter((skill) => {
    const matchesSearch =
      !search ||
      skill.name.toLowerCase().includes(search) ||
      (skill.description || "")
        .toLowerCase()
        .includes(search);

    const matchesCategory =
      !filters.category ||
      filters.category === "all" ||
      skill.category === filters.category;

    const matchesLevel =
      !filters.level ||
      filters.level === "all" ||
      getSkillLevel(skill.proficiency) ===
        filters.level;

    return (
      matchesSearch &&
      matchesCategory &&
      matchesLevel
    );
  });
}

export function sortSkills(skills = [], sortBy = "gap") {
  return [...skills].sort((a, b) => {
    switch (sortBy) {
      case "proficiency":
        return b.proficiency - a.proficiency;

      case "lowest":
        return a.proficiency - b.proficiency;

      case "name":
        return a.name.localeCompare(b.name);

      default:
        return getSkillGap(b) - getSkillGap(a);
    }
  });
}

export function getSkillDistribution(skills = []) {
  const distribution = {};

  skills.forEach((skill) => {
    const category = skill.category || "other";

    distribution[category] =
      (distribution[category] || 0) + 1;
  });

  return Object.entries(distribution).map(
    ([category, count]) => ({
      category,
      name: getSkillCategoryLabel(category),
      count,
      color:
        skillCategoryColors[category] ||
        skillCategoryColors.other,
    })
  );
}
