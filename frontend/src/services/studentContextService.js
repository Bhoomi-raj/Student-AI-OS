
import {
  getSemesters,
  getAcademicData,
} from "./academicService";

import {
  getProductivityData,
} from "./productivityService";

import {
  getCareerData,
} from "./careerService";

import {
  normalizeAcademicContext,
  normalizeProductivityContext,
  normalizeCareerContext,
} from "../utils/studentContextUtils";

async function getAcademicContext() {
  const semesters = await getSemesters();

  const semester =
    semesters.find(
      (item) =>
        item.status === "active" ||
        item.isActive === true
    ) || semesters[0];

  if (!semester) return null;

  const data = await getAcademicData(semester.id);

  return normalizeAcademicContext(data);
}

async function getProductivityContext() {
  const data = await getProductivityData();

  return normalizeProductivityContext(data);
}

async function getCareerContext() {
  const data = await getCareerData();

  return normalizeCareerContext(data);
}

export async function getStudentContext(
  settings = {}
) {
  const categories = [
    {
      id: "academic",
      load: getAcademicContext,
    },
    {
      id: "productivity",
      load: getProductivityContext,
    },
    {
      id: "career",
      load: getCareerContext,
    },
  ];

  const enabledCategories = categories.filter(
    (category) =>
      settings.enabled !== false &&
      settings[category.id] !== false
  );

  const results = await Promise.allSettled(
    enabledCategories.map(
      (category) => category.load()
    )
  );

  const context = {
    academic: null,
    productivity: null,
    career: null,
    errors: {},
    updatedAt: new Date().toISOString(),
  };

  results.forEach((result, index) => {
    const category = enabledCategories[index].id;

    if (result.status === "fulfilled") {
      context[category] = result.value;
    } else {
      context.errors[category] =
        "Unable to retrieve context.";
    }
  });

  return context;
}
