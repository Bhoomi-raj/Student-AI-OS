// ==========================================
// COMMON UTILITIES
// ==========================================

export function extractDate(value) {
  return value ? value.slice(0, 10) : null;
}

export function extractTime(value) {
    if (!value) return null;

    const time = String(value);

    if (/^\d{2}:\d{2}/.test(time)) {
        return time.slice(0, 5);
    }

    return time.slice(11, 16);
}

export function toLocalDateTime(date, time = "00:00") {
  return date ? `${date}T${time}:00` : null;
}

export function formatLocalDateTime(date) {
  const pad = (value) => String(value).padStart(2, "0");

  return (
    `${date.getFullYear()}-` +
    `${pad(date.getMonth() + 1)}-` +
    `${pad(date.getDate())}T` +
    `${pad(date.getHours())}:` +
    `${pad(date.getMinutes())}:` +
    `${pad(date.getSeconds())}`
  );
}

export function mapCategory(category) {
  const categories = [
    "academic",
    "career",
    "personal",
    "dsa",
    "skills",
    "other",
  ];

  return categories.includes(category)
    ? category
    : "other";
}


// ==========================================
// TASK MAPPERS
// ==========================================

export function mapTask(task) {
  return {
    id: task.task_id,
    title: task.title,
    description: task.description || "",
    category: task.category,
    priority: task.priority,
    status: task.status,
    dueDate: extractDate(task.deadline),
    estimatedMinutes: task.estimated_minutes ?? 0,
    createdAt: extractDate(task.created_at),
    completedAt: task.completed_at,
    updatedAt: task.updated_at,
  };
}

export function mapTaskPayload(payload) {
  const result = {};

  if ("title" in payload)
    result.title = payload.title.trim();

  if ("description" in payload)
    result.description = payload.description?.trim() || "";

  if ("category" in payload)
    result.category = mapCategory(payload.category);

  if ("priority" in payload)
    result.priority = payload.priority;

  if ("status" in payload)
    result.status = payload.status;

  if ("dueDate" in payload)
    result.deadline = toLocalDateTime(
      payload.dueDate,
      "23:59"
    );

  if ("estimatedMinutes" in payload)
    result.estimated_minutes = Number(
      payload.estimatedMinutes
    );

  return result;
}


// ==========================================
// STUDY SESSION MAPPERS
// ==========================================

export function mapStudySession(session) {
  return {
    id: session.session_id,
    title: session.title,
    category: session.category,
    date: extractDate(session.start_time),
    startTime: session.start_time,
    endTime: session.end_time,
    durationMinutes: Number(
      session.duration_minutes || 0
    ),
    source:
      session.session_type === "pomodoro"
        ? "pomodoro"
        : "manual",
    sessionType: session.session_type,
    status: session.status,
    taskId: session.task_id ?? null,
    focusSessionId: session.focus_session_id ?? null,
    breakMinutes: session.break_minutes ?? 0,
    focusRating: session.focus_rating,
    notes: session.notes || "",
    createdAt: session.created_at,
    updatedAt: session.updated_at,
    completedAt:
      session.status === "completed"
        ? session.end_time
        : null,
  };
}


// ==========================================
// GOAL MAPPERS
// ==========================================

export function mapGoal(goal) {
  const target = Number(goal.target_value ?? 100);

  const progress = Number(
    goal.progress_percentage ?? 0
  );

  const current = Number(
    goal.current_value ??
    ((target * progress) / 100)
  );

  const today = formatLocalDateTime(
    new Date()
  ).slice(0, 10);

  let status = "active";

  if (goal.status === "completed") {
    status = "completed";
  } else if (goal.status === "cancelled") {
    status = "cancelled";
  } else if (
    goal.target_date &&
    goal.target_date < today
  ) {
    status = "overdue";
  }

  return {
    id: goal.goal_id,
    title: goal.title,
    description: goal.description || "",
    category: goal.category,
    period: goal.period ?? goal.goal_type,
    targetValue: target,
    currentValue: current,
    unit: goal.unit ?? "%",
    startDate: goal.start_date,
    deadline: goal.target_date,
    progressPercentage: progress,
    priority: goal.priority,
    status,
    completedAt: goal.completed_at,
    createdAt: goal.created_at,
    updatedAt: goal.updated_at,
  };
}


// ==========================================
// REMINDER MAPPERS
// ==========================================

export function mapReminder(reminder) {
  return {
    id: reminder.reminder_id,

    title: reminder.title,

    description: reminder.description ?? "",

    category: reminder.reminder_type,

    priority: reminder.priority ?? "medium",

    date: extractDate(reminder.reminder_time),

    time: extractTime(reminder.reminder_time),

    status: reminder.status,

    completedAt: reminder.completed_at ?? null,

    snoozeCount: reminder.snooze_count ?? 0,

    createdAt: reminder.created_at,

    updatedAt: reminder.updated_at,
  };
}


// ==========================================
// STUDY PLAN MAPPERS
// ==========================================

export function timeToMinutes(time) {
  const [hours, minutes] = time
    .split(":")
    .map(Number);

  return hours * 60 + minutes;
}

export function mapStudyPlanItem(item) {
  const startTime = extractTime(item.start_time);
  const endTime = extractTime(item.end_time);

  return {
    id: item.item_id,

    title: item.title,

    type: item.block_type ?? "study",

    category: item.category,

    source: item.source,

    sourceId: item.source_id,

    priority: item.priority,

    score: Number(item.score ?? 0),

    reason: item.reason ?? "",

    date: item.scheduled_date,

    startTime,

    endTime,

    durationMinutes:
      timeToMinutes(endTime) -
      timeToMinutes(startTime),

    status: item.status,

    completed: item.status === "completed",

    completedAt: item.completed_at ?? null,
  };
}

export function mapStudyPlan(plan) {
  return {
    id: plan.plan_id,

    title: plan.title,

    description: plan.description ?? "",

    date: plan.start_date,

    status: plan.status,

    availableMinutes:
      plan.available_minutes ??
      plan.target_study_minutes,

    targetStudyMinutes:
      plan.target_study_minutes,

    settings: plan.planner_settings ?? {},

    blocks: (plan.items ?? [])
      .map(mapStudyPlanItem)
      .sort((a, b) =>
        a.startTime.localeCompare(b.startTime)
      ),

    unscheduled: plan.unscheduled_items ?? [],

    generatedAt: plan.generated_at ?? null,

    createdAt: plan.created_at,

    updatedAt: plan.updated_at,
  };
}


// ==========================================
// DEFAULT PRODUCTIVITY SETTINGS
// ==========================================

export const defaultProductivitySettings = {
  dailyStudyGoal: 360,
  weeklyStudyGoal: 1800,
  focusDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  sessionsBeforeLongBreak: 4,
};


// ==========================================
// UNIFIED PRODUCTIVITY OVERVIEW
// ==========================================
export function mapProductivityOverview(data) {
  return {
    settings: mapProductivitySettings(data.settings ?? {}),

    tasks: (data.tasks || []).map(mapTask),

    studySessions: (data.study_sessions || [])
      .filter(
        (session) => session.status === "completed"
      )
      .map(mapStudySession),

    goals: (data.goals || []).map(mapGoal),

    reminders: (data.reminders || []).map(mapReminder),

    studyPlans: (data.study_plans || []).map(mapStudyPlan),

    analytics: data.analytics ?? null,
  };
}
export function mapProductivitySettings(settings = {}) {
  return {
    dailyStudyGoal: settings.daily_study_goal ?? 360,
    weeklyStudyGoal: settings.weekly_study_goal ?? 1800,
    focusDuration: settings.focus_duration ?? 25,
    shortBreakDuration: settings.short_break_duration ?? 5,
    longBreakDuration: settings.long_break_duration ?? 15,
    sessionsBeforeLongBreak:
      settings.sessions_before_long_break ?? 4,
  };
}

export function mapSettingsPayload(payload) {
  const fields = {
    dailyStudyGoal: "daily_study_goal",
    weeklyStudyGoal: "weekly_study_goal",
    focusDuration: "focus_duration",
    shortBreakDuration: "short_break_duration",
    longBreakDuration: "long_break_duration",
    sessionsBeforeLongBreak: "sessions_before_long_break",
  };

  const result = {};

  for (const [frontend, backend] of Object.entries(fields)) {
    if (frontend in payload) {
      result[backend] = Number(payload[frontend]);
    }
  }

  return result;
}
export function mapStudySessionPayload(payload) {
  const duration = Number(payload.durationMinutes);

  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error("Invalid study duration");
  }

  const today = formatLocalDateTime(new Date()).slice(0, 10);

  const date = payload.date || today;

  const endTime =
    date === today
      ? new Date()
      : new Date(`${date}T23:59:00`);

  const startTime = new Date(
    endTime.getTime() - duration * 60 * 1000
  );

  return {
    title: payload.title || "Study Session",
    category: mapCategory(payload.category),
    session_type: "normal",
    start_time: formatLocalDateTime(startTime),
    end_time: formatLocalDateTime(endTime),
    break_minutes: 0,
    status: "completed",
    task_id: payload.taskId ?? null,
  };
}
export function mapGoalPayload(payload) {
  const result = {};

  if ("title" in payload)
    result.title = payload.title.trim();

  if ("description" in payload)
    result.description = payload.description?.trim() || "";

  if ("category" in payload)
    result.category = mapCategory(payload.category);

  if ("period" in payload) {
    result.period = payload.period;

    result.goal_type =
      payload.period === "long_term"
        ? "long_term"
        : "short_term";
  }

  if ("targetValue" in payload)
    result.target_value = Number(payload.targetValue);

  if ("currentValue" in payload)
    result.current_value = Number(payload.currentValue);

  if ("unit" in payload)
    result.unit = payload.unit.trim();

  if ("startDate" in payload)
    result.start_date = payload.startDate;

  if ("deadline" in payload)
    result.target_date = payload.deadline || null;

  return result;
}
export function mapReminderPayload(payload) {
  const result = {};

  if ("title" in payload) {
    result.title = payload.title.trim();
  }

  if ("description" in payload) {
    result.description =
      payload.description?.trim() || "";
  }

  if ("category" in payload) {
    result.reminder_type = mapCategory(
      payload.category
    );
  }

  if ("priority" in payload) {
    result.priority = payload.priority;
  }

  if ("date" in payload && "time" in payload) {
    result.reminder_time =
      `${payload.date}T${payload.time.slice(0, 5)}:00`;
  }

  return result;
}
export function mapStudyPlanItemPayload(block, date) {
  const isBreak = block.type === "break";

  const normalizeTime = (time) => {
    if (time === "24:00" || time === "24:00:00") {
      throw new Error(
        "Study blocks cannot end at 24:00"
      );
    }

    return time.length === 5
      ? `${time}:00`
      : time;
  };

  return {
    title: block.title,

    description: block.description ?? null,

    scheduled_date: date,

    start_time: normalizeTime(block.startTime),

    end_time: normalizeTime(block.endTime),

    block_type: isBreak ? "break" : "study",

    category: isBreak
      ? null
      : mapCategory(block.category),

    priority:
      block.priority === "urgent"
        ? "high"
        : block.priority || "medium",

    source: block.source ?? null,

    source_id:
      Number.isInteger(block.sourceId)
        ? block.sourceId
        : null,

    score: block.score ?? null,

    reason: block.reason ?? null,

    status: block.completed
      ? "completed"
      : "pending",
  };
}
export function mapStudyPlanPayload(payload) {
  const date = payload.date;

  const blocks = (payload.blocks ?? []).filter(
    (block) => Number(block.durationMinutes) > 0
  );

  const studyBlocks = blocks.filter(
    (block) => block.type !== "break"
  );

  if (!date) {
    throw new Error("Study plan date is required");
  }

  if (!studyBlocks.length) {
    throw new Error(
      "Study plan must contain at least one study block"
    );
  }

  const targetStudyMinutes = studyBlocks.reduce(
    (total, block) =>
      total + Number(block.durationMinutes),
    0
  );

  return {
    title: `Study Plan - ${date}`,

    description: "Personalized daily study schedule",

    category: "mixed",

    plan_type: "daily",

    start_date: date,

    end_date: date,

    target_study_minutes: targetStudyMinutes,

    available_minutes:
      Number(payload.availableMinutes),

    generated_by: "manual",

    status: "upcoming",

    planner_settings: payload.settings ?? {},

    unscheduled_items: payload.unscheduled ?? [],

    generated_at: formatLocalDateTime(new Date()),

    items: blocks.map((block) =>
      mapStudyPlanItemPayload(block, date)
    ),
  };
}