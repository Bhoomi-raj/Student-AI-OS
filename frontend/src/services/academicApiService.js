import apiClient, { getApiError } from "./apiClient";

import {
  mapSemester,
  mapSubject,
  mapAttendance,
  mapTimetable,
  mapExam,
  mapMark,
  mapAssignment,
  mapMaterial,
  mapAcademicOverview,
} from "../utils/academicMappers";

const BASE_URL = "/api/v1";

async function request(operation) {
  try {
    const response = await operation();

    return response.data;

  } catch (error) {
    console.error("ACADEMIC API ERROR:", {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      response: error.response?.data,
      message: error.message,
    });

    throw new Error(getApiError(error), {
      cause: error,
    });
  }
}
function semesterPayload(payload) {
  return {
    semester_number: payload.number,
    academic_year: payload.academicYear,
    start_date: payload.startDate,
    end_date: payload.endDate,

    status:
      payload.status === "active"
        ? "ongoing"
        : payload.status,
  };
}
export async function getSemesters() {
  const semesters = await request(() =>
    apiClient.get(`${BASE_URL}/semesters`)
  );

  let performance = {
    semesters: [],
    cgpa: null,
  };

  try {
    performance = await request(() =>
      apiClient.get(
        `${BASE_URL}/academics/performance`
      )
    );
  } catch (error) {
    console.error(
      "Academic performance API failed:",
      error
    );
  }

  return semesters.map((semester) => {
    const result = performance?.semesters?.find(
      (item) =>
        item.semester_id === semester.semester_id
    );

    return mapSemester(semester, result);
  });
}
export async function createSemester(payload) {
  const data = await request(() =>
    apiClient.post(
      `${BASE_URL}/semesters`,
      semesterPayload(payload)
    )
  );

  return mapSemester(data);
}
export async function updateSemester(
  semesterId,
  payload
) {
  const data = await request(() =>
    apiClient.patch(
      `${BASE_URL}/semesters/${semesterId}`,
      semesterPayload(payload)
    )
  );

  return mapSemester(data);
}
export async function activateSemester(semesterId) {
  const data = await request(() =>
    apiClient.post(
      `${BASE_URL}/semesters/${semesterId}/activate`
    )
  );

  return mapSemester(data);
}
export async function finalizeSemester(semesterId) {
  const data = await request(() =>
    apiClient.post(
      `${BASE_URL}/semesters/${semesterId}/finalize`
    )
  );

  return mapSemester(data);
}
export async function deleteSemester(semesterId) {
  await request(() =>
    apiClient.delete(
      `${BASE_URL}/semesters/${semesterId}`
    )
  );
}
function subjectPayload(payload) {
  return {
    subject_name: payload.name,
    subject_code: payload.code,
    teacher_name: payload.faculty,
    credits:
      payload.credits === undefined
        ? undefined
        : Number(payload.credits),

    subject_type: payload.type,
    description: payload.description,
  };
}
export async function getSubjects(semesterId) {
  const data = await request(() =>
    apiClient.get(`${BASE_URL}/subjects`, {
      params: {
        semester_id: semesterId,
      },
    })
  );

  return data.map(mapSubject);
}
export async function createSubject(
  semesterId,
  payload
) {
  const data = await request(() =>
    apiClient.post(`${BASE_URL}/subjects`, {
      semester_id: Number(semesterId),

      ...subjectPayload(payload),
    })
  );

  return mapSubject(data);
}
export async function updateSubject(
  subjectId,
  payload
) {
  const data = await request(() =>
    apiClient.patch(
      `${BASE_URL}/subjects/${subjectId}`,
      subjectPayload(payload)
    )
  );

  return mapSubject(data);
}
export async function deleteSubject(subjectId) {
  await request(() =>
    apiClient.delete(
      `${BASE_URL}/subjects/${subjectId}`
    )
  );
}

function attendancePayload(payload) {
  const lectureNumber =
    payload.lectureNumber ?? payload.session;

  return {
    lecture_date: payload.date,

    lecture_number:
      lectureNumber === undefined
        ? undefined
        : Number(lectureNumber),

    status: payload.status,

    remarks: payload.remarks,
  };
}
export async function getAttendanceRecords(
  semesterId,
  subjectId = null
) {
  const data = await request(() =>
    apiClient.get(`${BASE_URL}/attendance`, {
      params: {
        semester_id: semesterId,

        subject_id: subjectId ?? undefined,
      },
    })
  );

  return data.map((item) =>
    mapAttendance(item, semesterId)
  );
}
export async function createAttendance(
  semesterId,
  payload
) {
  const data = await request(() =>
    apiClient.post(`${BASE_URL}/attendance`, {
      subject_id: Number(payload.subjectId),

      ...attendancePayload(payload),
    })
  );

  return mapAttendance(data, semesterId);
}export async function updateAttendance(
  recordId,
  payload
) {
  const data = await request(() =>
    apiClient.patch(
      `${BASE_URL}/attendance/${recordId}`,
      attendancePayload(payload)
    )
  );

  return mapAttendance(data, payload.semesterId);
}
export async function deleteAttendance(recordId) {
  await request(() =>
    apiClient.delete(
      `${BASE_URL}/attendance/${recordId}`
    )
  );
}
function timetablePayload(payload) {
  return {
    day_of_week: payload.day?.toLowerCase(),

    start_time: payload.startTime,

    end_time: payload.endTime,

    room_number: payload.room,

    lecture_type:
      payload.type === "lecture"
        ? "theory"
        : payload.type,
  };
}
export async function getTimetable(semesterId) {
  const data = await request(() =>
    apiClient.get(`${BASE_URL}/timetable`, {
      params: {
        semester_id: semesterId,
      },
    })
  );

  return data.map((item) =>
    mapTimetable(item, semesterId)
  );
}
export async function createTimetableEntry(
  semesterId,
  payload
) {
  const data = await request(() =>
    apiClient.post(`${BASE_URL}/timetable`, {
      subject_id: Number(payload.subjectId),

      ...timetablePayload(payload),
    })
  );

  return mapTimetable(data, semesterId);
}
export async function updateTimetableEntry(
  entryId,
  payload
) {
  const data = await request(() =>
    apiClient.patch(
      `${BASE_URL}/timetable/${entryId}`,
      timetablePayload(payload)
    )
  );

  return mapTimetable(data, payload.semesterId);
}
export async function deleteTimetableEntry(entryId) {
  await request(() =>
    apiClient.delete(
      `${BASE_URL}/timetable/${entryId}`
    )
  );
}
const EXAM_TYPE_MAP = {
  "Quiz": "quiz",
  "Class Test": "internal",
  "Internal": "internal",
  "Mid Semester": "mid_sem",
  "End Semester": "end_sem",
  "Practical": "practical",
  "Other": "other",
};

function examPayload(payload) {
  return {
    exam_name: payload.name ?? payload.type,

    exam_type:
      EXAM_TYPE_MAP[payload.type] ??
      payload.type,

    exam_date: payload.date,

    start_time: payload.startTime || null,
    end_time: payload.endTime || null,

    room_number: payload.room,

    total_marks:
      payload.totalMarks === undefined
        ? undefined
        : Number(payload.totalMarks),

    passing_marks:
      payload.passingMarks === undefined
        ? undefined
        : payload.passingMarks === "" ||
          payload.passingMarks === null
        ? null
        : Number(payload.passingMarks),

    syllabus: payload.syllabus,
  };
}
export async function getExams(semesterId) {
  const data = await request(() =>
    apiClient.get(`${BASE_URL}/exams`, {
      params: {
        semester_id: semesterId,
      },
    })
  );

  return data.map((item) =>
    mapExam(item, semesterId)
  );
}
export async function createExam(
  semesterId,
  payload
) {
  const data = await request(() =>
    apiClient.post(`${BASE_URL}/exams`, {
      subject_id: Number(payload.subjectId),

      ...examPayload(payload),
    })
  );

  return mapExam(data, semesterId);
}
export async function updateExam(
  examId,
  payload
) {
  const updates = examPayload(payload);

  if (payload.startTime === undefined) {
    delete updates.start_time;
  }

  if (payload.endTime === undefined) {
    delete updates.end_time;
  }

  const data = await request(() =>
    apiClient.patch(
      `${BASE_URL}/exams/${examId}`,
      updates
    )
  );

  return mapExam(data, payload.semesterId);
}
export async function deleteExam(examId) {
  await request(() =>
    apiClient.delete(
      `${BASE_URL}/exams/${examId}`
    )
  );
}
export async function updateExamPreparation() {
  throw new Error(
    "Exam preparation tracking is not yet supported by the backend."
  );
}

function markPayload(payload) {
  return {
    marks_obtained:
      payload.obtainedMarks === undefined
        ? undefined
        : Number(payload.obtainedMarks),

    remarks: payload.remarks,
  };
}
export async function getMarks(semesterId) {
  const data = await request(() =>
    apiClient.get(`${BASE_URL}/marks`, {
      params: {
        semester_id: semesterId,
      },
    })
  );

  return data.map((item) =>
    mapMark(item, semesterId)
  );
}
export async function createMark(
  semesterId,
  payload
) {
  if (!payload.examId) {
    throw new Error("Please select an exam.");
  }

  const data = await request(() =>
    apiClient.post(`${BASE_URL}/marks`, {
      exam_id: Number(payload.examId),

      ...markPayload(payload),
    })
  );

  return mapMark(data, semesterId);
}
export async function updateMark(
  markId,
  payload
) {
  const data = await request(() =>
    apiClient.patch(
      `${BASE_URL}/marks/${markId}`,
      markPayload(payload)
    )
  );

  return mapMark(data, payload.semesterId);
}
export async function deleteMark(markId) {
  await request(() =>
    apiClient.delete(
      `${BASE_URL}/marks/${markId}`
    )
  );
}
function assignmentPayload(payload) {
  return {
    title: payload.title,
    description: payload.description,

    assigned_date: payload.assignedDate,

    deadline:
      payload.deadline ??
      (payload.dueDate
        ? `${payload.dueDate}T23:59:59`
        : undefined),

    priority: payload.priority,

    status:
      payload.status === "graded"
        ? "submitted"
        : payload.status,

    total_marks:
      payload.totalMarks === undefined
        ? undefined
        : payload.totalMarks === null ||
          payload.totalMarks === ""
        ? null
        : Number(payload.totalMarks),

    marks_obtained:
      payload.obtainedMarks === undefined
        ? undefined
        : payload.obtainedMarks === null ||
          payload.obtainedMarks === ""
        ? null
        : Number(payload.obtainedMarks),
  };
}
export async function getAssignments(semesterId) {
  const data = await request(() =>
    apiClient.get(`${BASE_URL}/assignments`, {
      params: {
        semester_id: semesterId,
      },
    })
  );

  return data.map((item) =>
    mapAssignment(item, semesterId)
  );
}
export async function createAssignment(
  semesterId,
  payload
) {
  if (!payload.assignedDate) {
    throw new Error("Please select an assigned date.");
  }

  const data = await request(() =>
    apiClient.post(`${BASE_URL}/assignments`, {
      subject_id: Number(payload.subjectId),

      ...assignmentPayload(payload),
    })
  );

  return mapAssignment(data, semesterId);
}
export async function updateAssignment(
  assignmentId,
  payload
) {
  const data = await request(() =>
    apiClient.patch(
      `${BASE_URL}/assignments/${assignmentId}`,
      assignmentPayload(payload)
    )
  );

  return mapAssignment(data, payload.semesterId);
}
export async function updateAssignmentStatus(
  assignmentId,
  status
) {
  if (status === "graded") {
    throw new Error(
      "Record assignment marks to mark it as graded."
    );
  }

  const data = await request(() =>
    apiClient.patch(
      `${BASE_URL}/assignments/${assignmentId}/status`,
      {
        status,
      }
    )
  );

  return mapAssignment(data);
}
export async function deleteAssignment(assignmentId) {
  await request(() =>
    apiClient.delete(
      `${BASE_URL}/assignments/${assignmentId}`
    )
  );
}
const MATERIAL_TYPE_MAP = {
  notes: "notes",
  pdf: "pdf",
  video: "video",
  book: "book",
  website: "website",
  presentation: "presentation",
  pyq: "other",
  other: "other",
};

function materialPayload(payload) {
  return {
    title: payload.title,

    description: payload.description,

    material_type:
      MATERIAL_TYPE_MAP[payload.category] ??
      payload.category,

    resource_url: payload.resourceUrl,

    is_bookmarked: payload.bookmarked,
  };
}
export async function getMaterials(semesterId) {
  const data = await request(() =>
    apiClient.get(`${BASE_URL}/materials`, {
      params: {
        semester_id: semesterId,
      },
    })
  );

  return data.map((item) =>
    mapMaterial(item, semesterId)
  );
}
export async function createMaterial(
  semesterId,
  payload
) {
  if (!payload.resourceUrl?.trim()) {
    throw new Error(
      "Please provide a study material URL."
    );
  }

  const data = await request(() =>
    apiClient.post(`${BASE_URL}/materials`, {
      subject_id: Number(payload.subjectId),

      ...materialPayload(payload),
    })
  );

  return mapMaterial(data, semesterId);
}
export async function updateMaterial(
  materialId,
  payload
) {
  const data = await request(() =>
    apiClient.patch(
      `${BASE_URL}/materials/${materialId}`,
      materialPayload(payload)
    )
  );

  return mapMaterial(data, payload.semesterId);
}
export async function toggleMaterialBookmark(
  materialId
) {
  const current = await request(() =>
    apiClient.get(
      `${BASE_URL}/materials/${materialId}`
    )
  );

  const data = await request(() =>
    apiClient.patch(
      `${BASE_URL}/materials/${materialId}/bookmark`,
      {
        is_bookmarked: !current.is_bookmarked,
      }
    )
  );

  return mapMaterial(data);
}
export async function deleteMaterial(materialId) {
  await request(() =>
    apiClient.delete(
      `${BASE_URL}/materials/${materialId}`
    )
  );
}
export async function getMaterialFile() {
  throw new Error(
    "Physical file storage is not yet supported."
  );
}

export async function previewMaterial(materialId) {
  const material = await request(() =>
    apiClient.get(
      `${BASE_URL}/materials/${materialId}`
    )
  );

  if (!material.resource_url) {
    throw new Error(
      "No resource URL is available."
    );
  }

  const url = new URL(material.resource_url);

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Invalid resource URL.");
  }

  window.open(
    url.href,
    "_blank",
    "noopener,noreferrer"
  );
}

export async function downloadMaterial(materialId) {
  throw new Error(
    "Direct file download is not yet supported. Please open the resource link."
  );
}
export async function getAcademicAnalytics(semesterId) {
  return request(() =>
    apiClient.get(
      `${BASE_URL}/academics/analytics`,
      {
        params: {
          semester_id: semesterId,
        },
      }
    )
  );
}

export async function getAcademicPerformance() {
  return request(() =>
    apiClient.get(
      `${BASE_URL}/academics/performance`
    )
  );
}
export async function getAcademicInsights(semesterId) {
  return request(() =>
    apiClient.get(
      `${BASE_URL}/academics/insights`,
      {
        params: {
          semester_id: semesterId,
        },
      }
    )
  );
}
export async function getAcademicData(semesterId) {
  const [overview, semesters] = await Promise.all([
    request(() =>
      apiClient.get(
        `${BASE_URL}/academics/overview`,
        {
          params: {
            semester_id: semesterId,
          },
        }
      )
    ),

    request(() =>
      apiClient.get(`${BASE_URL}/semesters`)
    ),
  ]);

  const mappedData = mapAcademicOverview(overview);

  const activeSemester = semesters.find(
    (semester) => semester.status === "ongoing"
  );

  return {
    ...mappedData,

    currentSemesterId:
      activeSemester?.semester_id ?? null,

    selectedSemesterId: semesterId,

    semesters: semesters.map((semester) => {
      const performance =
        overview.performance?.semesters?.find(
          (item) =>
            item.semester_id === semester.semester_id
        );

      return mapSemester(semester, performance);
    }),
  };
}