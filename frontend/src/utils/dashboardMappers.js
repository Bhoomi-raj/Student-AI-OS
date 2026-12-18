
export function mapDashboard(response) {
  const profile = response.profile ?? {};
  const academic = response.academic ?? {};
  const productivity = response.productivity ?? {};

  return {
    student: {
      id: profile.user_id,
      name: profile.full_name ?? "Student",
      fullName: profile.full_name ?? "Student",
      firstName:
        profile.full_name?.trim().split(/\s+/)[0] ||
        "Student",

      college: profile.college_name,
      degree: profile.degree,
      branch: profile.branch,
      semester: profile.current_semester,
      graduationYear: profile.graduation_year,
    },

    statistics: {
      attendance: {
        value: academic.attendance_percentage ?? null,
        target: 75,
        change: null,
      },

      cgpa: {
        value: null,
        maximum: 10,
        change: null,
      },

      upcomingExams: {
        count: academic.upcoming_exams ?? null,
        nextExamInDays: null,
      },

      pendingTasks: {
        count: productivity.pending_tasks ?? null,
        highPriority: null,
      },
    },

    timetable: [],

    upcomingExams: [],

    studyProgress: {
      weeklyTarget:
        Number(productivity.weekly_study_goal ?? 0) / 60,

      dailyTarget:
        Number(productivity.daily_study_goal ?? 0) / 60,

      weeklyHours:
        Number(productivity.weekly_study_minutes ?? 0) / 60,

      todayHours:
        Number(productivity.today_study_minutes ?? 0) / 60,

      weeklyData: [],
    },

    tasks: [],

    aiInsights: [],

    academic,
    productivity,

    career: response.career ?? {},
    ai: response.ai ?? {},

    alerts: response.alerts ?? [],

    upcomingDeadlines:
      response.upcoming_deadlines ?? [],

    overdueDeadlines:
      response.overdue_deadlines ?? [],

    generatedAt: response.generated_at,
  };
}

function getCalendarDayNumber(date) {
  return Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  ) / 86400000;
}

function getDaysRemaining(dateString) {
  if (!dateString) return null;

  const [year, month, day] = String(dateString)
    .slice(0, 10)
    .split("-")
    .map(Number);

  if (!year || !month || !day) return null;

  const examDay =
    Date.UTC(year, month - 1, day) / 86400000;

  return examDay - getCalendarDayNumber(new Date());
}

function getTimeMinutes(time) {
  const match = String(time ?? "").match(
    /^(\d{1,2}):(\d{2})/
  );

  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (hours > 23 || minutes > 59) return null;

  return hours * 60 + minutes;
}

export function mapDashboardTimetable(
  timetable = [],
  subjects = []
) {
  const now = new Date();

  const today = now.toLocaleDateString("en-US", {
    weekday: "long",
  }).toLowerCase();

  const currentMinutes =
    now.getHours() * 60 + now.getMinutes();

  const subjectMap = new Map(
    subjects.map((subject) => [
      subject.id,
      subject,
    ])
  );

  return timetable
    .filter(
      (item) =>
        String(item.day).toLowerCase() === today
    )
    .map((item) => {
      const subject = subjectMap.get(item.subjectId);

      const start = getTimeMinutes(item.startTime);
      const end = getTimeMinutes(item.endTime);

      let status = "scheduled";

      if (start != null && end != null) {
        if (currentMinutes >= end) {
          status = "ended";
        } else if (currentMinutes >= start) {
          status = "ongoing";
        } else {
          status = "upcoming";
        }
      }

      return {
        id: item.id,

        subject: subject?.name ?? "Subject",

        subjectCode: subject?.code ?? "",

        faculty:
          subject?.faculty || "Faculty not assigned",

        room: item.room || "Room not assigned",

        startTime: item.startTime,

        endTime: item.endTime,

        type:
          item.type === "practical"
            ? "lab"
            : item.type,

        status,
      };
    })
    .sort(
      (a, b) =>
        a.startTime.localeCompare(b.startTime)
    );
}

export function mapDashboardExams(
  exams = [],
  subjects = [],
  upcomingDays = 30
) {
  const subjectMap = new Map(
    subjects.map((subject) => [
      subject.id,
      subject,
    ])
  );

  return exams
    .map((exam) => ({
      ...exam,

      subject:
        subjectMap.get(exam.subjectId)?.name ??
        "Subject",

      daysRemaining: getDaysRemaining(exam.date),

      preparation: exam.preparation ?? null,
    }))
    .filter(
      (exam) =>
        exam.status !== "completed" &&
        exam.daysRemaining != null &&
        exam.daysRemaining >= 0 &&
        exam.daysRemaining <= upcomingDays
    )
    .sort(
      (a, b) =>
        a.daysRemaining - b.daysRemaining
    );
}

export function mapWeeklyStudyData(
  sessions = [],
  now = new Date()
) {
  const today = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  const monday = new Date(today);

  const dayOffset = (today.getDay() + 6) % 7;

  monday.setDate(
    today.getDate() - dayOffset
  );

  const dayNames = [
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat",
    "Sun",
  ];

  function formatDate(date) {
    const year = date.getFullYear();

    const month = String(
      date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
      date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  const weeklyData = dayNames.map(
    (day, index) => {
      const date = new Date(monday);

      date.setDate(
        monday.getDate() + index
      );

      return {
        day,
        date: formatDate(date),
        minutes: 0,
      };
    }
  );

  const dayMap = new Map(
    weeklyData.map((item) => [
      item.date,
      item,
    ])
  );

  for (const session of sessions) {
    if (session.status !== "completed") {
      continue;
    }

    const date = String(
      session.date ?? ""
    ).slice(0, 10);

    const duration = Number(
      session.durationMinutes
    );

    if (
      !Number.isFinite(duration) ||
      duration <= 0
    ) {
      continue;
    }

    const day = dayMap.get(date);

    if (day) {
      day.minutes += duration;
    }
  }

  return weeklyData.map((item) => ({
    ...item,
    hours: item.minutes / 60,
  }));
}

export function mapDashboardRecommendations(
  recommendations = []
) {
  const priorityOrder = {
    critical: 0,
    high: 1,
    medium: 2,
    low: 3,
  };

  const now = Date.now();

  const typeConfig = {
    attendance: {
      type: "attendance",
      actionLabel: "View attendance",
      actionPath: "/academics/attendance",
    },

    exam: {
      type: "exam",
      actionLabel: "View exams",
      actionPath: "/academics/exams",
    },

    productivity: {
      type: "productivity",
      actionLabel: "View productivity",
      actionPath: "/productivity",
    },

    study_plan: {
      type: "productivity",
      actionLabel: "View study plans",
      actionPath: "/productivity",
    },

    academic: {
      type: "general",
      actionLabel: "View academics",
      actionPath: "/academics",
    },

    career: {
      type: "career",
      actionLabel: "Explore career",
      actionPath: "/career",
    },

    general: {
      type: "general",
      actionLabel: "Explore AI Assistant",
      actionPath: "/ai",
    },
  };

  return recommendations
    .filter((item) => {
      const status = String(
        item.status ?? ""
      ).toLowerCase();

      if (
        !["pending", "accepted"].includes(status)
      ) {
        return false;
      }

      if (item.expiresAt) {
        const expiresAt = new Date(
          item.expiresAt
        ).getTime();

        if (
          Number.isFinite(expiresAt) &&
          expiresAt <= now
        ) {
          return false;
        }
      }

      return true;
    })
    .sort(
      (a, b) =>
        (priorityOrder[a.priority] ?? 4) -
        (priorityOrder[b.priority] ?? 4)
    )
    .slice(0, 5)
    .map((item) => {
      const type = String(
        item.type ?? "general"
      ).toLowerCase();

      const config =
        typeConfig[type] ??
        typeConfig.general;

      return {
        id: item.id,

        title: item.title,

        description: item.description,

        type: config.type,

        priority: item.priority,

        confidence: item.confidence ?? null,

        status: item.status,

        actionLabel: config.actionLabel,

        actionPath: config.actionPath,

        createdAt: item.createdAt,
      };
    });
}
