import useFocusTimer from "../hooks/useFocusTimer";
import {
  createContext,
  useState,
  useEffect,
  useRef,
} from "react";

import {
    createStudyPlan,
updateStudyPlanBlock,
deleteStudyPlan,
  getProductivityData,
  updateProductivityTaskStatus,
  createTask,
  updateTask,
  deleteTask,
  createStudySession,
updateStudySession,
deleteStudySession,
updateStudyTargets, 
createGoal,
updateGoal,
updateGoalProgress,
deleteGoal,
createReminder,
updateReminder,
deleteReminder,
updateReminderStatus,
snoozeReminder,
} from "../services/productivityService";

export const ProductivityContext = createContext(null);

export function ProductivityProvider({ children }) {
    const { sessionVersion } = useFocusTimer();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const mutationLock = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        const response = await getProductivityData();

        if (!cancelled) {
          setData(response);
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error.message ||
            "Failed to load productivity data"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      cancelled = true;
    };
}, [retryCount, sessionVersion]);

  function retry() {
    if (mutationLock.current) return;

    setRetryCount((previous) => previous + 1);
  }

  async function refreshProductivityData() {
    const response = await getProductivityData();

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
      throw new Error(
        "Productivity data is not ready"
      );
    }

    mutationLock.current = true;
    setSaving(true);

    try {
      const result = await operation();

      try {
        await refreshProductivityData();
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

  async function changeTaskStatus(taskId, status) {
    return executeMutation(() =>
      updateProductivityTaskStatus(taskId, status)
    );
  }
async function addTask(payload) {
  return executeMutation(() =>
    createTask(payload)
  );
}

async function editTask(taskId, payload) {
  return executeMutation(() =>
    updateTask(taskId, payload)
  );
}

async function removeTask(taskId) {
  return executeMutation(() =>
    deleteTask(taskId)
  );
}
async function addStudySession(payload) {
  return executeMutation(() =>
    createStudySession(payload)
  );
}

async function editStudySession(
  sessionId,
  payload
) {
  return executeMutation(() =>
    updateStudySession(sessionId, payload)
  );
}

async function removeStudySession(sessionId) {
  return executeMutation(() =>
    deleteStudySession(sessionId)
  );
}

async function saveStudyTargets(payload) {
  return executeMutation(() =>
    updateStudyTargets(payload)
  );
}
async function addGoal(payload) {
  return executeMutation(() =>
    createGoal(payload)
  );
}

async function editGoal(goalId, payload) {
  return executeMutation(() =>
    updateGoal(goalId, payload)
  );
}

async function changeGoalProgress(
  goalId,
  currentValue
) {
  return executeMutation(() =>
    updateGoalProgress(goalId, currentValue)
  );
}

async function removeGoal(goalId) {
  return executeMutation(() =>
    deleteGoal(goalId)
  );
}
async function addReminder(payload) {
  return executeMutation(() =>
    createReminder(payload)
  );
}

async function editReminder(reminderId, payload) {
  return executeMutation(() =>
    updateReminder(reminderId, payload)
  );
}

async function removeReminder(reminderId) {
  return executeMutation(() =>
    deleteReminder(reminderId)
  );
}

async function changeReminderStatus(
  reminderId,
  status
) {
  return executeMutation(() =>
    updateReminderStatus(reminderId, status)
  );
}

async function postponeReminder(
  reminderId,
  minutes
) {
  return executeMutation(() =>
    snoozeReminder(reminderId, minutes)
  );
}
async function addStudyPlan(payload) {
  return executeMutation(() =>
    createStudyPlan(payload)
  );
}

async function changeStudyPlanBlock(
  planId,
  blockId,
  completed
) {
  return executeMutation(() =>
    updateStudyPlanBlock(
      planId,
      blockId,
      completed
    )
  );
}

async function removeStudyPlan(planId) {
  return executeMutation(() =>
    deleteStudyPlan(planId)
  );
}
 const value = {
    addStudyPlan,
changeStudyPlanBlock,
removeStudyPlan,
    addReminder,
editReminder,
removeReminder,
changeReminderStatus,
postponeReminder,
    addGoal,
editGoal,
changeGoalProgress,
removeGoal,
    addStudySession,
editStudySession,
removeStudySession,
saveStudyTargets,
  data,
  loading,
  saving,
  error,
  retry,
  refreshProductivityData,
  changeTaskStatus,
  addTask,
  editTask,
  removeTask,
};

  return (
    <ProductivityContext.Provider value={value}>
      {children}
    </ProductivityContext.Provider>
  );
}

export default ProductivityProvider;
