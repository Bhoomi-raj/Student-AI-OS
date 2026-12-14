import * as api from "./careerApiService";
import { mapStudentSkill } from "../utils/careerMappers";

export async function getSkills() {
  const data = await api.getStudentSkills();

  return data.map(mapStudentSkill);
}

export async function getSkillCatalogue() {
  return api.getSkillCatalogue();
}

function validateProgress(value) {
  const progress = Number(value);

  if (
    value == null ||
    value === "" ||
    !Number.isFinite(progress) ||
    progress < 0 ||
    progress > 100
  ) {
    throw new Error(
      "Progress must be between 0 and 100"
    );
  }

  return progress;
}

function getProficiencyLevel(progress) {
  if (progress >= 90) return "expert";
  if (progress >= 70) return "advanced";
  if (progress >= 40) return "intermediate";

  return "beginner";
}

export async function createSkill(payload) {
  const catalogue = await api.getSkillCatalogue();

  const skill = catalogue.find(
    (item) =>
      item.skill_name.trim().toLowerCase() ===
      payload.name?.trim().toLowerCase()
  );

  if (!skill) {
    throw new Error(
      "Please select a skill from the skill catalogue"
    );
  }

  const progress = validateProgress(
    payload.proficiency
  );

  const data = await api.createStudentSkill({
    skill_id: skill.skill_id,

    proficiency_level:
      getProficiencyLevel(progress),

    progress_percentage: progress,

    is_target_skill:
      Number(payload.targetProficiency) > 0,

    notes: payload.description?.trim() || null,
  });

  return mapStudentSkill(data);
}

export async function updateSkill(skillId, payload) {
  const body = {};

  if ("proficiency" in payload) {
    const progress = validateProgress(
      payload.proficiency
    );

    body.progress_percentage = progress;

    body.proficiency_level =
      getProficiencyLevel(progress);
  }

  if ("targetProficiency" in payload) {
    body.is_target_skill =
      Number(payload.targetProficiency) > 0;
  }

  if ("description" in payload) {
    body.notes =
      payload.description?.trim() || null;
  }

  const data = await api.updateStudentSkill(
    skillId,
    body
  );

  return mapStudentSkill(data);
}

export async function deleteSkill(skillId) {
  await api.deleteStudentSkill(skillId);

  return { success: true };
}