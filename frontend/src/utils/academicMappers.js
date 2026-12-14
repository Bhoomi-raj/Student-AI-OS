const SUBJECT_COLORS = [
  "#2563EB",
  "#059669",
  "#D97706",
  "#7C3AED",
  "#DC2626",
  "#0284C7",
];

const EXAM_TYPES = {
  quiz: "Quiz",
  internal: "Class Test",
  mid_sem: "Mid Semester",
  end_sem: "End Semester",
  practical: "Practical",
  other: "Other",
};

function numberOrNull(value) {
  return value == null ? null : Number(value);
}

function formatTime(value) {
  return value ? value.slice(0, 5) : "";
}

function localDate() {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}
export function mapSemester(item, performance = null) {
  return {
    id: item.semester_id,
    number: item.semester_number,
    name: `Semester ${item.semester_number}`,
    academicYear: item.academic_year,
    startDate: item.start_date,
    endDate: item.end_date,

    status:
      item.status === "ongoing"
        ? "active"
        : item.status,

    credits: performance?.credits ?? null,
    sgpa: performance?.sgpa ?? null,
    isEstimated: true,
  };
}export function mapSubject(item) {
  return {
    id: item.subject_id,
    semesterId: item.semester_id,

    name: item.subject_name,
    code: item.subject_code,
    faculty: item.teacher_name ?? "",

    credits: item.credits,
    type: item.subject_type,
    description: item.description ?? "",

    totalClasses: item.total_classes ?? 0,
    attendedClasses: item.attended_classes ?? 0,

    color:
      SUBJECT_COLORS[
        (item.subject_id - 1) % SUBJECT_COLORS.length
      ],
  };
}
export function mapAttendance(item, semesterId) {
  return {
    id: item.attendance_id,
    semesterId,
    subjectId: item.subject_id,

    date: item.lecture_date,
    lectureNumber: item.lecture_number,
    session: item.lecture_number,

    status: item.status,
    remarks: item.remarks ?? "",
  };
}
export function mapTimetable(item, semesterId) {
  return {
    id: item.timetable_id,
    semesterId,
    subjectId: item.subject_id,

    day: item.day_of_week,

    startTime: formatTime(item.start_time),
    endTime: formatTime(item.end_time),

    room: item.room_number ?? "",

    type:
      item.lecture_type === "theory"
        ? "lecture"
        : item.lecture_type,
  };
}
export function mapExam(item, semesterId, marks = []) {
  const hasResult = marks.some(
    (mark) => mark.exam_id === item.exam_id
  );

  return {
    id: item.exam_id,
    semesterId,
    subjectId: item.subject_id,

    name: item.exam_name,

    type:
      EXAM_TYPES[item.exam_type] ??
      item.exam_type,

    date: item.exam_date,

    startTime: formatTime(item.start_time),
    endTime: formatTime(item.end_time),

    room: item.room_number ?? "",

    totalMarks: Number(item.total_marks),
    passingMarks: numberOrNull(item.passing_marks),

    preparation: null,

    status:
      hasResult || item.exam_date < localDate()
        ? "completed"
        : "upcoming",

    syllabus: item.syllabus ?? "",
  };
}
export function mapMark(item, semesterId) {
  return {
    id: item.mark_id,
    semesterId,

    subjectId: item.subject_id,
    examId: item.exam_id,

    subjectName: item.subject_name,
    examName: item.exam_name,

    obtainedMarks: Number(item.marks_obtained),
    totalMarks: Number(item.total_marks),

    passingMarks: numberOrNull(item.passing_marks),

    percentage: item.percentage,
    result: item.result,

    remarks: item.remarks ?? "",
  };
}
export function mapAssignment(item, semesterId) {
  const isGraded =
    item.status === "submitted" &&
    item.marks_obtained != null;

  return {
    id: item.assignment_id,
    semesterId,
    subjectId: item.subject_id,

    title: item.title,
    description: item.description ?? "",

    assignedDate: item.assigned_date,

    dueDate: item.deadline.slice(0, 10),
    deadline: item.deadline,

    priority: item.priority,

    status: isGraded ? "graded" : item.status,

    estimatedHours: null,

    submittedDate:
      item.submitted_at?.slice(0, 10) ?? null,

    totalMarks: numberOrNull(item.total_marks),

    obtainedMarks:
      numberOrNull(item.marks_obtained),

    isOverdue: item.is_overdue,
  };
}
export function mapMaterial(item, semesterId) {
  return {
    id: item.material_id,
    semesterId,
    subjectId: item.subject_id,

    title: item.title,
    description: item.description ?? "",

    category: item.material_type,

    resourceUrl: item.resource_url ?? null,

    fileName: null,
    fileType: null,
    fileSize: null,

    bookmarked: item.is_bookmarked,

    createdAt: item.created_at ?? null,

    isLink: Boolean(item.resource_url),
  };
}
export function mapAcademicOverview(response) {
  const semesterId = response.semester.semester_id;

  const performance = response.performance ?? {};
  const analytics = response.analytics ?? {};

  const semesterPerformance =
    performance.semesters?.find(
      (item) => item.semester_id === semesterId
    );

  const semester = mapSemester(
    response.semester,
    semesterPerformance
  );

  const subjects = (response.subjects ?? []).map(
    mapSubject
  );

  const attendanceRecords = (
    response.attendance_records ?? []
  ).map((item) => mapAttendance(item, semesterId));

  const timetable = (response.timetable ?? []).map(
    (item) => mapTimetable(item, semesterId)
  );

  const rawMarks = response.marks ?? [];

  const exams = (response.exams ?? []).map(
    (item) => mapExam(item, semesterId, rawMarks)
  );

  const marks = rawMarks.map(
    (item) => mapMark(item, semesterId)
  );

  const assignments = (
    response.assignments ?? []
  ).map((item) => mapAssignment(item, semesterId));

  const studyMaterials = (
    response.materials ?? []
  ).map((item) => mapMaterial(item, semesterId));

  const totalClasses = subjects.reduce(
    (sum, subject) =>
      sum + Number(subject.totalClasses ?? 0),
    0
  );

  const attendedClasses = subjects.reduce(
    (sum, subject) =>
      sum + Number(subject.attendedClasses ?? 0),
    0
  );

  const attendance =
    totalClasses > 0
      ? Number(
          ((attendedClasses / totalClasses) * 100)
            .toFixed(2)
        )
      : null;

  const totalCredits = subjects.reduce(
    (sum, subject) =>
      sum + Number(subject.credits ?? 0),
    0
  );

  const cgpa = performance.cgpa ?? null;

  const sgpa =
    analytics.estimated_sgpa ??
    semesterPerformance?.sgpa ??
    null;

  return {
    semester,
    semesterId,
    currentSemesterId: semesterId,

    subjects,
    attendanceRecords,
    timetable,
    exams,
    marks,
    assignments,
    studyMaterials,

    attendanceTarget:
      analytics.attendance?.target ?? 75,

    cgpa,
    sgpa,

    analytics,
    performance,
    insights: response.insights ?? [],
    isEstimated: true,

    statistics: {
      totalSubjects: subjects.length,
      totalCredits,
      totalClasses,
      attendedClasses,
      missedClasses: totalClasses - attendedClasses,
      attendance,
      cgpa,
      sgpa,

      totalExams: exams.length,

      upcomingExams: exams.filter(
        (item) => item.status === "upcoming"
      ).length,

      totalAssignments: assignments.length,

      pendingAssignments: assignments.filter(
        (item) =>
          item.status === "pending" ||
          item.status === "in_progress"
      ).length,

      totalMaterials: studyMaterials.length,
    },
  };
}