
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  getDashboardData,
  updateTaskStatus,
} from "../services/dashboardService";

function useDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [taskError, setTaskError] = useState(null);

  const [reloadKey, setReloadKey] = useState(0);

  const updatingTasks = useRef(new Set());

  const retry = useCallback(() => {
    setReloadKey((previous) => previous + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchDashboard() {
      try {
        setLoading(true);
        setError(null);

        const response = await getDashboardData();

        if (!cancelled) {
          setData(response);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.message ||
            "Failed to load dashboard data"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchDashboard();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  async function toggleTask(taskId) {
    if (
      !data ||
      updatingTasks.current.has(taskId)
    ) {
      return;
    }

    const task = data.tasks.find(
      (item) => item.id === taskId
    );

    if (!task || task.status === "cancelled") {
      return;
    }

    updatingTasks.current.add(taskId);

    try {
      setTaskError(null);

      await updateTaskStatus(
        taskId,
        !task.completed
      );

      retry();

    } catch (err) {
      setTaskError(
        err.message ||
        "Failed to update task"
      );
    } finally {
      updatingTasks.current.delete(taskId);
    }
  }

  return {
    data,
    loading,
    error,
    taskError,
    toggleTask,
    retry,
  };
}

export default useDashboard;
