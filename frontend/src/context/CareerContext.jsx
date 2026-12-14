
import {
  createContext,
  useState,
  useEffect,
  useRef,
} from "react";

import {
    createCareerRoadmap,
updateCareerRoadmapStatus,
updateRoadmapMilestone,
deleteCareerRoadmap,
    updateInterviewQuestionStatus,
toggleInterviewBookmark,
updateInterviewQuestionNotes,
createMockInterview,
deleteMockInterview,
    createResume,
uploadResume,
updateResume,
duplicateResume,
setPrimaryResume,
deleteResume,
    createApplication,
updateApplication,
updateApplicationStatus,
deleteApplication,
    createProject,
updateProject,
deleteProject,
toggleFeaturedProject,
createProjectMilestone,
toggleProjectMilestone,
deleteProjectMilestone,
  getCareerData,
  createSkill,
  updateSkill,
  deleteSkill,
  createDSAProblem,
  updateDSAProblem,
  deleteDSAProblem,
  toggleDSABookmark,
  toggleDSARevision,
  updateDSATarget,
  updateDSATopicProgress,
} from "../services/careerService";

export const CareerContext = createContext(null);

export function CareerProvider({ children }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const mutationLock = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchCareerData() {
      try {
        setLoading(true);
        setError(null);

        const response = await getCareerData();

        if (!cancelled) {
          setData(response);
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error.message ||
              "Failed to load career data"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchCareerData();

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  function retry() {
    if (mutationLock.current) return;

    setRetryCount((previous) => previous + 1);
  }

  async function refreshCareerData() {
    const response = await getCareerData();

    setData(response);

    return response;
  }

  async function executeMutation(operation) {
    if (mutationLock.current) {
      throw new Error(
        "Another operation is in progress"
      );
    }

    if (loading || !data || error) {
      throw new Error("Career data is not ready");
    }

    mutationLock.current = true;
    setSaving(true);

    try {
      const result = await operation();

      try {
        await refreshCareerData();
      } catch {
        setError(
          "Changes saved, but data could not be refreshed. Please retry."
        );
      }

      return result;
    } finally {
      mutationLock.current = false;
      setSaving(false);
    }
  }

  async function addSkill(payload) {
    return executeMutation(
      () => createSkill(payload)
    );
  }

  async function editSkill(skillId, payload) {
    return executeMutation(
      () => updateSkill(skillId, payload)
    );
  }

  async function removeSkill(skillId) {
    return executeMutation(
      () => deleteSkill(skillId)
    );
  }
async function addProblem(payload) {
  return executeMutation(
    () => createDSAProblem(payload)
  );
}

async function editProblem(problemId, payload) {
  return executeMutation(
    () => updateDSAProblem(problemId, payload)
  );
}

async function removeProblem(problemId) {
  return executeMutation(
    () => deleteDSAProblem(problemId)
  );
}

async function bookmarkProblem(problemId) {
  return executeMutation(
    () => toggleDSABookmark(problemId)
  );
}

async function reviseProblem(problemId) {
  return executeMutation(
    () => toggleDSARevision(problemId)
  );
}

async function saveDSATarget(target) {
  return executeMutation(
    () => updateDSATarget(target)
  );
}

async function saveTopicProgress(topicId, progress) {
  return executeMutation(
    () => updateDSATopicProgress(topicId, progress)
  );
}

async function addProject(payload) {
  return executeMutation(
    () => createProject(payload)
  );
}

async function editProject(projectId, payload) {
  return executeMutation(
    () => updateProject(projectId, payload)
  );
}

async function removeProject(projectId) {
  return executeMutation(
    () => deleteProject(projectId)
  );
}

async function featureProject(projectId) {
  return executeMutation(
    () => toggleFeaturedProject(projectId)
  );
}

async function addMilestone(projectId, title) {
  return executeMutation(
    () => createProjectMilestone(projectId, title)
  );
}

async function changeMilestoneStatus(
  projectId,
  milestoneId
) {
  return executeMutation(
    () => toggleProjectMilestone(
      projectId,
      milestoneId
    )
  );
}

async function removeMilestone(
  projectId,
  milestoneId
) {
  return executeMutation(
    () => deleteProjectMilestone(
      projectId,
      milestoneId
    )
  );
}
async function addApplication(payload) {
  return executeMutation(
    () => createApplication(payload)
  );
}

async function editApplication(id, payload) {
  return executeMutation(
    () => updateApplication(id, payload)
  );
}

async function changeApplicationStatus(id, status) {
  return executeMutation(
    () => updateApplicationStatus(id, status)
  );
}

async function removeApplication(id) {
  return executeMutation(
    () => deleteApplication(id)
  );
}
async function addResume(payload) {
  return executeMutation(
    () => createResume(payload)
  );
}

async function addUploadedResume(payload, file) {
  return executeMutation(
    () => uploadResume(payload, file)
  );
}

async function editResume(id, payload) {
  return executeMutation(
    () => updateResume(id, payload)
  );
}

async function copyResume(id) {
  return executeMutation(
    () => duplicateResume(id)
  );
}

async function changePrimaryResume(id) {
  return executeMutation(
    () => setPrimaryResume(id)
  );
}

async function removeResume(id) {
  return executeMutation(
    () => deleteResume(id)
  );
}
async function changeQuestionStatus(id, status) {
  return executeMutation(
    () => updateInterviewQuestionStatus(id, status)
  );
}

async function toggleQuestionBookmark(id) {
  return executeMutation(
    () => toggleInterviewBookmark(id)
  );
}

async function saveQuestionNotes(id, notes) {
  return executeMutation(
    () => updateInterviewQuestionNotes(id, notes)
  );
}

async function addMockInterview(payload) {
  return executeMutation(
    () => createMockInterview(payload)
  );
}

async function removeMockInterview(id) {
  return executeMutation(
    () => deleteMockInterview(id)
  );
}
async function addRoadmap(payload) {
  return executeMutation(
    () => createCareerRoadmap(payload)
  );
}

async function changeRoadmapStatus(id, status) {
  return executeMutation(
    () => updateCareerRoadmapStatus(id, status)
  );
}

async function editRoadmapMilestone(
  roadmapId,
  milestoneId,
  payload
) {
  return executeMutation(
    () => updateRoadmapMilestone(
      roadmapId,
      milestoneId,
      payload
    )
  );
}

async function removeRoadmap(id) {
  return executeMutation(
    () => deleteCareerRoadmap(id)
  );
}
  const value = {
    // Career Roadmap
addRoadmap,
changeRoadmapStatus,
editRoadmapMilestone,
removeRoadmap,
    // Interview Preparation
changeQuestionStatus,
toggleQuestionBookmark,
saveQuestionNotes,
addMockInterview,
removeMockInterview,
    // Resume Management
addResume,
addUploadedResume,
editResume,
copyResume,
changePrimaryResume,
removeResume,
    // Application Tracker
addApplication,
editApplication,
changeApplicationStatus,
removeApplication,
    // Project Portfolio
addProject,
editProject,
removeProject,
featureProject,
addMilestone,
changeMilestoneStatus,
removeMilestone,
  data,
  loading,
  saving,
  error,
  retry,
  refreshCareerData,

  // Skill Management
  addSkill,
  editSkill,
  removeSkill,

  // DSA Tracker
  addProblem,
  editProblem,
  removeProblem,
  bookmarkProblem,
  reviseProblem,
  saveDSATarget,
  saveTopicProgress,

  };

  return (
    <CareerContext.Provider value={value}>
      {children}
    </CareerContext.Provider>
  );
}

export default CareerProvider;
