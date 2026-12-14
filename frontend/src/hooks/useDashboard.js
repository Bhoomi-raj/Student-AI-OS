
import {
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

  const updatingTasks = useRef(new Set());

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
  }, []);

  async function toggleTask(taskId) {
    if (!data || updatingTasks.current.has(taskId)) {
      return;
    }

    const task = data.tasks.find(
      (item) => item.id === taskId
    );

    if (!task) {
      return;
    }

    updatingTasks.current.add(taskId);

    try {
      setTaskError(null);

      const updatedTask = await updateTaskStatus(
        taskId,
        !task.completed
      );

      setData((previousData) => {
        const updatedTasks = previousData.tasks.map(
          (item) =>
            item.id === taskId
              ? updatedTask
              : item
        );

        const pendingTasks = updatedTasks.filter(
          (item) => !item.completed
        );

        return {
          ...previousData,

          tasks: updatedTasks,

          statistics: {
            ...previousData.statistics,

            pendingTasks: {
              count: pendingTasks.length,

              highPriority: pendingTasks.filter(
                (item) => item.priority === "high"
              ).length,
            },
          },
        };
      });
    } catch (err) {
      setTaskError(
        err.message || "Failed to update task"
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
  };
}

export default useDashboard;
