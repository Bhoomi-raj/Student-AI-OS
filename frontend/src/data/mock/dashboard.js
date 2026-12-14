
import { student } from "./student";

export const dashboardData = {
  student,

  statistics: {
    attendance: {
      value: 87,
      target: 75,
      change: 2.5,
    },

    cgpa: {
      value: 8.42,
      maximum: 10,
      change: 0.24,
    },

    upcomingExams: {
      count: 2,
      nextExamInDays: 3,
    },

    pendingTasks: {
      count: 5,
      highPriority: 2,
    },
  },

  timetable: [
    {
      id: 1,
      subject: "Data Structures",
      subjectCode: "CS401",
      faculty: "Prof. Sharma",
      room: "Room 204",
      startTime: "09:00",
      endTime: "10:00",
      type: "lecture",
      status: "completed",
    },
    {
      id: 2,
      subject: "Database Management",
      subjectCode: "CS402",
      faculty: "Prof. Verma",
      room: "Room 305",
      startTime: "10:00",
      endTime: "11:00",
      type: "lecture",
      status: "upcoming",
    },
    {
      id: 3,
      subject: "Operating Systems",
      subjectCode: "CS403",
      faculty: "Prof. Singh",
      room: "Lab 102",
      startTime: "11:30",
      endTime: "13:00",
      type: "lab",
      status: "upcoming",
    },
    {
      id: 4,
      subject: "Machine Learning",
      subjectCode: "CS404",
      faculty: "Prof. Gupta",
      room: "Room 201",
      startTime: "14:00",
      endTime: "15:00",
      type: "lecture",
      status: "upcoming",
    },
  ],

  upcomingExams: [
    {
      id: 1,
      subject: "Data Structures",
      type: "Mid Semester",
      daysRemaining: 3,
      preparation: 65,
      totalMarks: 50,
    },
    {
      id: 2,
      subject: "Database Management",
      type: "Mid Semester",
      daysRemaining: 6,
      preparation: 40,
      totalMarks: 50,
    },
  ],

  studyProgress: {
    weeklyTarget: 30,
    dailyTarget: 5,

    weeklyData: [
      { day: "Mon", hours: 4 },
      { day: "Tue", hours: 5.5 },
      { day: "Wed", hours: 3 },
      { day: "Thu", hours: 6 },
      { day: "Fri", hours: 4.5 },
      { day: "Sat", hours: 2 },
      { day: "Sun", hours: 3 },
    ],
  },

  tasks: [
    {
      id: 1,
      title: "Complete DBMS Assignment",
      category: "Academic",
      due: "Today",
      priority: "high",
      completed: false,
    },
    {
      id: 2,
      title: "Revise Binary Trees",
      category: "DSA",
      due: "Today",
      priority: "high",
      completed: false,
    },
    {
      id: 3,
      title: "Prepare OS Notes",
      category: "Academic",
      due: "Tomorrow",
      priority: "medium",
      completed: false,
    },
    {
      id: 4,
      title: "Update Resume",
      category: "Career",
      due: "This week",
      priority: "low",
      completed: false,
    },
    {
      id: 5,
      title: "Practice SQL Queries",
      category: "Skills",
      due: "This week",
      priority: "medium",
      completed: false,
    },
  ],

  aiInsights: [
    {
      id: 1,
      type: "exam",
      title: "Upcoming exam alert",
      description:
        "Your Data Structures exam is in 3 days. Focus on graphs and dynamic programming.",
      priority: "high",
      actionLabel: "Create Study Plan",
      actionPath: "/productivity",
    },
    {
      id: 2,
      type: "attendance",
      title: "Attendance is on track",
      description:
        "Your overall attendance is above the minimum requirement. Keep it up!",
      priority: "low",
      actionLabel: "View Attendance",
      actionPath: "/academics",
    },
    {
      id: 3,
      type: "productivity",
      title: "Almost at your weekly goal",
      description:
        "You are close to completing your weekly study target.",
      priority: "medium",
      actionLabel: "View Progress",
      actionPath: "/productivity",
    },
  ],
};
