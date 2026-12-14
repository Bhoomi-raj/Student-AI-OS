
import { dashboardData } from "../data/mock/dashboard";

// Temporary in-memory mock database
let mockDatabase = structuredClone(dashboardData);

function delay(ms = 300) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function updateTaskStatistics() {
  const pendingTasks = mockDatabase.tasks.filter(
    (task) => !task.completed
  );

  mockDatabase.statistics.pendingTasks = {
    count: pendingTasks.length,

    highPriority: pendingTasks.filter(
      (task) => task.priority === "high"
    ).length,
  };
}

export async function getDashboardData() {
  await delay(500);

  updateTaskStatistics();

  return structuredClone(mockDatabase);
}

export async function updateTaskStatus(
  taskId,
  completed
) {
  await delay();

  const task = mockDatabase.tasks.find(
    (item) => item.id === taskId
  );

  if (!task) {
    throw new Error("Task not found");
  }

  task.completed = completed;

  updateTaskStatistics();

  return structuredClone(task);
}
