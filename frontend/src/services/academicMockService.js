import {
  isValidAcademicYear,
} from "../utils/semesterUtils";
import {

    materialCategories,
} from "../constants/materialOptions";

import {
  validateMaterialFile,
  getFileExtension,
} from "../utils/materialUtils";
import {
  assignmentPriorities,
  assignmentStatuses,
} from "../constants/assignmentOptions";

import {
  isAssignmentCompleted,
} from "../utils/assignmentUtils";

import {
  weekDays,
  classTypes,
} from "../constants/timetableOptions";

import {
  isValidTime,
  timeToMinutes,
  hasTimeConflict,
} from "../utils/timetableUtils";
import {
  getLocalDate,
  isValidDate,
} from "../utils/attendanceUtils";
import { academicData } from "../data/mock/academic";
import {
  examTypes,
  examStatuses,
} from "../constants/examOptions";

import {
  hasExamConflict,
  getExamStatus,
} from "../utils/examUtils";
let mockDatabase = structuredClone(academicData);

mockDatabase.semesters ??= [];
mockDatabase.subjects ??= [];
mockDatabase.attendanceRecords ??= [];
mockDatabase.timetable ??= [];
mockDatabase.exams ??= [];
mockDatabase.assignments ??= [];

let nextAssignmentId =
  Math.max(
    0,
    ...mockDatabase.assignments.map(
      (item) => item.id
    )
  ) + 1;

// VALIDATION

function validateAssignmentData(
  semesterId,
  payload
) {
  const subject = mockDatabase.subjects.find(
    (item) =>
      item.id === payload.subjectId &&
      item.semesterId === semesterId
  );

  if (!subject) {
    throw new Error("Invalid subject");
  }

  if (!payload.title?.trim()) {
    throw new Error("Assignment title is required");
  }

  if (!isValidDate(payload.dueDate)) {
    throw new Error("Invalid deadline");
  }

  if (!assignmentPriorities.some(
    (item) => item.value === payload.priority
  )) {
    throw new Error("Invalid priority");
  }

  if (!assignmentStatuses.some(
    (item) => item.value === payload.status
  )) {
    throw new Error("Invalid assignment status");
  }

  if (
    !Number.isFinite(payload.estimatedHours) ||
    payload.estimatedHours <= 0 ||
    payload.estimatedHours > 100
  ) {
    throw new Error(
      "Estimated hours must be between 0 and 100"
    );
  }
}

function normalizeAssignment(payload) {
  return {
    subjectId: payload.subjectId,
    title: payload.title.trim(),
    description: payload.description?.trim() || "",
    dueDate: payload.dueDate,
    priority: payload.priority,
    status: payload.status,
    estimatedHours: payload.estimatedHours,
  };
}

// CREATE

export async function createAssignment(
  semesterId,
  payload
) {
  await delay();

  validateAssignmentData(semesterId, payload);

  const assignment = {
    id: nextAssignmentId++,
    semesterId,
    ...normalizeAssignment(payload),

    submittedDate: isAssignmentCompleted(payload)
      ? getLocalDate()
      : null,
  };

  mockDatabase.assignments.push(assignment);

  return structuredClone(assignment);
}

// READ

export async function getAssignments(semesterId) {
  await delay();

  return structuredClone(
    mockDatabase.assignments.filter(
      (item) => item.semesterId === semesterId
    )
  );
}

// UPDATE

export async function updateAssignment(
  assignmentId,
  payload
) {
  await delay();

  const assignment =
    mockDatabase.assignments.find(
      (item) => item.id === assignmentId
    );

  if (!assignment) {
    throw new Error("Assignment not found");
  }

  const updatedAssignment = {
    ...assignment,
    ...payload,
  };

  validateAssignmentData(
    assignment.semesterId,
    updatedAssignment
  );

  const submittedDate =
    isAssignmentCompleted(updatedAssignment)
      ? assignment.submittedDate || getLocalDate()
      : null;

  Object.assign(assignment, {
    ...normalizeAssignment(updatedAssignment),
    submittedDate,
  });

  return structuredClone(assignment);
}

// UPDATE STATUS

export async function updateAssignmentStatus(
  assignmentId,
  status
) {
  return updateAssignment(
    assignmentId,
    { status }
  );
}

// DELETE

export async function deleteAssignment(
  assignmentId
) {
  await delay();

  const index =
    mockDatabase.assignments.findIndex(
      (item) => item.id === assignmentId
    );

  if (index === -1) {
    throw new Error("Assignment not found");
  }

  mockDatabase.assignments.splice(index, 1);

  return { success: true };
}

mockDatabase.marks ??= [];

let nextMarkId =
  Math.max(
    0,
    ...mockDatabase.marks.map((mark) => mark.id)
  ) + 1;

// VALIDATE MARKS

function validateMarksData(
  semesterId,
  payload,
  excludedId = null
) {
  const exam = mockDatabase.exams.find(
    (item) =>
      item.id === payload.examId &&
      item.semesterId === semesterId
  );

  if (!exam) {
    throw new Error("Examination not found");
  }

  if (exam.status !== "completed") {
    throw new Error(
      "Marks can only be added for completed examinations"
    );
  }

  if (
    !Number.isFinite(payload.obtainedMarks) ||
    payload.obtainedMarks < 0 ||
    payload.obtainedMarks > exam.totalMarks
  ) {
    throw new Error(
      `Marks must be between 0 and ${exam.totalMarks}`
    );
  }

  const duplicate = mockDatabase.marks.some(
    (mark) =>
      mark.examId === payload.examId &&
      mark.id !== excludedId
  );

  if (duplicate) {
    throw new Error(
      "Marks already exist for this examination"
    );
  }

  return exam;
}

// CREATE

export async function createMark(
  semesterId,
  payload
) {
  await delay();

  const exam = validateMarksData(
    semesterId,
    payload
  );

  const mark = {
    id: nextMarkId++,

    semesterId,
    subjectId: exam.subjectId,
    examId: exam.id,

    obtainedMarks: payload.obtainedMarks,
    totalMarks: exam.totalMarks,

    remarks: payload.remarks?.trim() || "",
  };

  mockDatabase.marks.push(mark);

  return structuredClone(mark);
}

// READ

export async function getMarks(semesterId) {
  await delay();

  return structuredClone(
    mockDatabase.marks.filter(
      (mark) => mark.semesterId === semesterId
    )
  );
}

// UPDATE

export async function updateMark(markId, payload) {
  await delay();

  const mark = mockDatabase.marks.find(
    (item) => item.id === markId
  );

  if (!mark) {
    throw new Error("Marks record not found");
  }

  const updatedMark = {
    ...mark,
    ...payload,
  };

  const exam = validateMarksData(
    mark.semesterId,
    updatedMark,
    markId
  );

  Object.assign(mark, {
    subjectId: exam.subjectId,
    examId: exam.id,

    obtainedMarks: updatedMark.obtainedMarks,
    totalMarks: exam.totalMarks,

    remarks: updatedMark.remarks?.trim() || "",
  });

  return structuredClone(mark);
}

// DELETE

export async function deleteMark(markId) {
  await delay();

  const index = mockDatabase.marks.findIndex(
    (mark) => mark.id === markId
  );

  if (index === -1) {
    throw new Error("Marks record not found");
  }

  mockDatabase.marks.splice(index, 1);

  return { success: true };
}

mockDatabase.studyMaterials ??= [];

let nextMaterialId =
  Math.max(
    0,
    ...mockDatabase.studyMaterials.map(
      (item) => item.id
    )
  ) + 1;

// Temporary browser file storage

const materialFiles = new Map();

// VALIDATION

function validateMaterialData(semesterId, payload) {
  const subject = mockDatabase.subjects.find(
    (item) =>
      item.id === payload.subjectId &&
      item.semesterId === semesterId
  );

  if (!subject) {
    throw new Error("Invalid subject");
  }

  if (!payload.title?.trim()) {
    throw new Error("Material title is required");
  }

  if (
    !materialCategories.some(
      (item) => item.value === payload.category
    )
  ) {
    throw new Error("Invalid material category");
  }
}

// CREATE

export async function createMaterial(
  semesterId,
  payload
) {
  await delay();

  validateMaterialData(semesterId, payload);
  validateMaterialFile(payload.file);

  const material = {
    id: nextMaterialId++,
    semesterId,
    subjectId: payload.subjectId,

    title: payload.title.trim(),
    description: payload.description?.trim() || "",
    category: payload.category,

    fileName: payload.file.name,
    fileType: getFileExtension(payload.file.name),
    fileSize: payload.file.size,

    bookmarked: false,
    createdAt: new Date().toISOString(),
  };

  materialFiles.set(material.id, payload.file);

  mockDatabase.studyMaterials.push(material);

  return structuredClone(material);
}

// READ

export async function getMaterials(semesterId) {
  await delay();

  return structuredClone(
    mockDatabase.studyMaterials.filter(
      (item) => item.semesterId === semesterId
    )
  );
}

// UPDATE

export async function updateMaterial(
  materialId,
  payload
) {
  await delay();

  const material = mockDatabase.studyMaterials.find(
    (item) => item.id === materialId
  );

  if (!material) {
    throw new Error("Material not found");
  }

  const updatedMaterial = {
    ...material,
    ...payload,
  };

  validateMaterialData(
    material.semesterId,
    updatedMaterial
  );

  if (payload.file) {
    validateMaterialFile(payload.file);

    materialFiles.set(materialId, payload.file);

    material.fileName = payload.file.name;
    material.fileType = getFileExtension(
      payload.file.name
    );
    material.fileSize = payload.file.size;
  }

  Object.assign(material, {
    subjectId: updatedMaterial.subjectId,
    title: updatedMaterial.title.trim(),
    description:
      updatedMaterial.description?.trim() || "",
    category: updatedMaterial.category,
  });

  return structuredClone(material);
}

// BOOKMARK

export async function toggleMaterialBookmark(
  materialId
) {
  await delay();

  const material = mockDatabase.studyMaterials.find(
    (item) => item.id === materialId
  );

  if (!material) {
    throw new Error("Material not found");
  }

  material.bookmarked = !material.bookmarked;

  return structuredClone(material);
}

// DELETE

export async function deleteMaterial(materialId) {
  await delay();

  const index =
    mockDatabase.studyMaterials.findIndex(
      (item) => item.id === materialId
    );

  if (index === -1) {
    throw new Error("Material not found");
  }

  materialFiles.delete(materialId);

  mockDatabase.studyMaterials.splice(index, 1);

  return { success: true };
}

// GET FILE

export function getMaterialFile(materialId) {
  const file = materialFiles.get(materialId);

  if (!file) {
    throw new Error(
      "This sample material has no attached file. Upload or replace the document first."
    );
  }

  return file;
}

// DOWNLOAD

export function downloadMaterial(materialId) {
  const file = getMaterialFile(materialId);

  const url = URL.createObjectURL(file);

  const link = document.createElement("a");

  link.href = url;
  link.download = file.name;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

// PREVIEW

export function previewMaterial(materialId) {
  const file = getMaterialFile(materialId);

  const extension = getFileExtension(file.name);

  if (!["pdf", "txt"].includes(extension)) {
    throw new Error(
      "Preview is available for PDF and TXT files. Download other formats."
    );
  }

  const blob = new Blob([file], {
    type:
      extension === "pdf"
        ? "application/pdf"
        : "text/plain",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 60000);
}


function delay(ms = 300) {
  return new Promise((resolve) =>
    setTimeout(resolve, ms)
  );
}

export async function getSemesters() {
  await delay();

  return structuredClone(mockDatabase.semesters);
}

export async function getAcademicData(semesterId) {
  await delay(500);

  const semester = mockDatabase.semesters.find(
    (item) => item.id === semesterId
  );

  if (!semester) {
    throw new Error("Semester not found");
  }

  const filterBySemester = (items) =>
    items.filter(
      (item) => item.semesterId === semesterId
    );

  const subjects = filterBySemester(
    mockDatabase.subjects
  );

  const exams = filterBySemester(
    mockDatabase.exams
  );

  const assignments = filterBySemester(
    mockDatabase.assignments
  );

  const totalClasses = subjects.reduce(
    (sum, subject) => sum + subject.totalClasses,
    0
  );

  const attendedClasses = subjects.reduce(
    (sum, subject) => sum + subject.attendedClasses,
    0
  );

  const attendance =
    totalClasses > 0
      ? Math.round(
          (attendedClasses / totalClasses) * 100
        )
      : null;

  const result = {
    semester,
    subjects,
    exams,
    assignments,
    attendanceRecords: filterBySemester(
  mockDatabase.attendanceRecords
),
    timetable: filterBySemester(
      mockDatabase.timetable
    ),

    marks: filterBySemester(
      mockDatabase.marks
    ),

    studyMaterials: filterBySemester(
      mockDatabase.studyMaterials
    ),

    statistics: {
      totalSubjects: subjects.length,

      totalCredits: subjects.reduce(
        (sum, subject) => sum + subject.credits,
        0
      ),

      attendance,

      cgpa: mockDatabase.cgpa,

      sgpa: semester.sgpa,

      pendingAssignments: assignments.filter(
  (item) => !isAssignmentCompleted(item)
).length,

      upcomingExams: exams.filter(
        (item) => item.status === "upcoming"
      ).length,
    },

    attendanceTarget: mockDatabase.attendanceTarget,
  };

  return structuredClone(result);
}

let nextSubjectId =
  Math.max(0, ...mockDatabase.subjects.map((item) => item.id)) + 1;

function validateSubjectData(payload) {
  if (
    !payload.name?.trim() ||
    !payload.code?.trim() ||
    !payload.faculty?.trim()
  ) {
    throw new Error("All required fields must be provided");
  }

  if (
    !Number.isInteger(payload.credits) ||
    payload.credits < 1 ||
    payload.credits > 10
  ) {
    throw new Error("Invalid subject credits");
  }

  if (
    !["theory", "practical", "elective", "project"]
      .includes(payload.type)
  ) {
    throw new Error("Invalid subject type");
  }
}

function checkDuplicateCode(
  semesterId,
  code,
  excludedId = null
) {
  const exists = mockDatabase.subjects.some(
    (subject) =>
      subject.semesterId === semesterId &&
      subject.code.toUpperCase() === code.trim().toUpperCase() &&
      subject.id !== excludedId
  );

  if (exists) {
    throw new Error(
      "A subject with this code already exists in this semester"
    );
  }
}

// CREATE

export async function createSubject(semesterId, payload) {
  await delay();

  validateSubjectData(payload);

  const semester = mockDatabase.semesters.find(
    (item) => item.id === semesterId
  );

  if (!semester) {
    throw new Error("Semester not found");
  }

  checkDuplicateCode(semesterId, payload.code);

  const subject = {
    id: nextSubjectId++,
    semesterId,
    name: payload.name.trim(),
    code: payload.code.trim().toUpperCase(),
    faculty: payload.faculty.trim(),
    credits: payload.credits,
    type: payload.type,
    color: payload.color || "#2563EB",
    totalClasses: 0,
    attendedClasses: 0,
  };

  mockDatabase.subjects.push(subject);

  return structuredClone(subject);
}

// READ

export async function getSubjects(semesterId) {
  await delay();

  return structuredClone(
    mockDatabase.subjects.filter(
      (subject) => subject.semesterId === semesterId
    )
  );
}

// UPDATE

export async function updateSubject(subjectId, payload) {
  await delay();

  validateSubjectData(payload);

  const subject = mockDatabase.subjects.find(
    (item) => item.id === subjectId
  );

  if (!subject) {
    throw new Error("Subject not found");
  }

  checkDuplicateCode(
    subject.semesterId,
    payload.code,
    subjectId
  );

  Object.assign(subject, {
    name: payload.name.trim(),
    code: payload.code.trim().toUpperCase(),
    faculty: payload.faculty.trim(),
    credits: payload.credits,
    type: payload.type,
    color: payload.color || subject.color,
  });

  return structuredClone(subject);
}

// DELETE

export async function deleteSubject(subjectId) {
  await delay();

  const index = mockDatabase.subjects.findIndex(
    (item) => item.id === subjectId
  );

  if (index === -1) {
    throw new Error("Subject not found");
  }

  const relatedCollections = [
    "exams",
    "assignments",
    "timetable",
    "marks",
    "studyMaterials",
  ];

  const hasRelatedRecords = relatedCollections.some(
    (collection) =>
      mockDatabase[collection].some(
        (item) => item.subjectId === subjectId
      )
  );

  if (
    hasRelatedRecords ||
    mockDatabase.subjects[index].totalClasses > 0
  ) {
    throw new Error(
      "Cannot delete a subject containing academic records"
    );
  }

  mockDatabase.subjects.splice(index, 1);

  return { success: true };
}

let nextAttendanceId =
  Math.max(
    0,
    ...(mockDatabase.attendanceRecords ?? []).map(
      (record) => record.id
    )
  ) + 1;

// Preserve existing historical attendance counts.

const attendanceBaselines = new Map(
  mockDatabase.subjects.map((subject) => [
    subject.id,
    {
      totalClasses: subject.totalClasses,
      attendedClasses: subject.attendedClasses,
    },
  ])
);

// Recalculate subject attendance.

function recalculateSubjectAttendance(subjectId) {
  const subject = mockDatabase.subjects.find(
    (item) => item.id === subjectId
  );

  if (!subject) return;

  const baseline = attendanceBaselines.get(
    subjectId
  ) || {
    totalClasses: 0,
    attendedClasses: 0,
  };

  const records = mockDatabase.attendanceRecords.filter(
    (record) => record.subjectId === subjectId
  );

  const presentCount = records.filter(
    (record) => record.status === "present"
  ).length;

  subject.totalClasses =
    baseline.totalClasses + records.length;

  subject.attendedClasses =
    baseline.attendedClasses + presentCount;
}

// Validate attendance data.

function validateAttendanceData(
  semesterId,
  payload,
  excludedId = null
) {
  const subject = mockDatabase.subjects.find(
    (item) =>
      item.id === payload.subjectId &&
      item.semesterId === semesterId
  );

  if (!subject) {
    throw new Error("Invalid subject");
  }

  if (!isValidDate(payload.date)) {
    throw new Error("Invalid attendance date");
  }

  if (payload.date > getLocalDate()) {
    throw new Error(
      "Attendance cannot be marked for future dates"
    );
  }

  if (
    !["present", "absent"].includes(payload.status)
  ) {
    throw new Error("Invalid attendance status");
  }

  if (
    !Number.isInteger(payload.session) ||
    payload.session < 1 ||
    payload.session > 10
  ) {
    throw new Error("Invalid class session");
  }

  const duplicate =
    mockDatabase.attendanceRecords.some(
      (record) =>
        record.semesterId === semesterId &&
        record.subjectId === payload.subjectId &&
        record.date === payload.date &&
        record.session === payload.session &&
        record.id !== excludedId
    );

  if (duplicate) {
    throw new Error(
      "Attendance already exists for this class session"
    );
  }
}

// CREATE

export async function createAttendance(
  semesterId,
  payload
) {
  await delay();

  validateAttendanceData(semesterId, payload);

  const record = {
    id: nextAttendanceId++,
    semesterId,
    subjectId: payload.subjectId,
    date: payload.date,
    session: payload.session,
    status: payload.status,
  };

  mockDatabase.attendanceRecords.push(record);

  recalculateSubjectAttendance(record.subjectId);

  return structuredClone(record);
}

// READ

export async function getAttendanceRecords(
  semesterId
) {
  await delay();

  return structuredClone(
    mockDatabase.attendanceRecords.filter(
      (record) => record.semesterId === semesterId
    )
  );
}

// UPDATE

export async function updateAttendance(
  recordId,
  payload
) {
  await delay();

  const record = mockDatabase.attendanceRecords.find(
    (item) => item.id === recordId
  );

  if (!record) {
    throw new Error("Attendance record not found");
  }

  validateAttendanceData(
    record.semesterId,
    payload,
    recordId
  );

  const previousSubjectId = record.subjectId;

  Object.assign(record, {
    subjectId: payload.subjectId,
    date: payload.date,
    session: payload.session,
    status: payload.status,
  });

  recalculateSubjectAttendance(previousSubjectId);

  if (previousSubjectId !== record.subjectId) {
    recalculateSubjectAttendance(record.subjectId);
  }

  return structuredClone(record);
}

// DELETE

export async function deleteAttendance(recordId) {
  await delay();

  const index =
    mockDatabase.attendanceRecords.findIndex(
      (record) => record.id === recordId
    );

  if (index === -1) {
    throw new Error("Attendance record not found");
  }

  const subjectId =
    mockDatabase.attendanceRecords[index].subjectId;

  mockDatabase.attendanceRecords.splice(index, 1);

  recalculateSubjectAttendance(subjectId);

  return { success: true };
}

let nextExamId =
  Math.max(
    0,
    ...mockDatabase.exams.map((exam) => exam.id)
  ) + 1;

// VALIDATION

function validateExamData(
  semesterId,
  payload,
  excludedId = null
) {
  const subject = mockDatabase.subjects.find(
    (item) =>
      item.id === payload.subjectId &&
      item.semesterId === semesterId
  );

  if (!subject) {
    throw new Error("Invalid subject");
  }

  if (!isValidDate(payload.date)) {
    throw new Error("Invalid examination date");
  }

  if (
    !isValidTime(payload.startTime) ||
    !isValidTime(payload.endTime) ||
    payload.endTime <= payload.startTime
  ) {
    throw new Error("Invalid examination timing");
  }

  if (!examTypes.some(
    (item) => item.value === payload.type
  )) {
    throw new Error("Invalid exam type");
  }

  if (!examStatuses.some(
    (item) => item.value === payload.status
  )) {
    throw new Error("Invalid exam status");
  }

  if (
    !Number.isInteger(payload.totalMarks) ||
    payload.totalMarks <= 0
  ) {
    throw new Error("Total marks must be positive");
  }

  if (
    !Number.isInteger(payload.preparation) ||
    payload.preparation < 0 ||
    payload.preparation > 100
  ) {
    throw new Error(
      "Preparation must be between 0 and 100"
    );
  }

  if (!payload.room?.trim()) {
    throw new Error("Exam room is required");
  }

  const conflict = mockDatabase.exams.find(
    (exam) =>
      exam.semesterId === semesterId &&
      exam.id !== excludedId &&
      hasExamConflict(exam, payload)
  );

  if (conflict) {
    const conflictingSubject =
      mockDatabase.subjects.find(
        (item) => item.id === conflict.subjectId
      );

    throw new Error(
      `Exam conflicts with ${
        conflictingSubject?.name || "another exam"
      }`
    );
  }
}

function normalizeExam(payload) {
  return {
    subjectId: payload.subjectId,
    type: payload.type,
    date: payload.date,
    startTime: payload.startTime,
    endTime: payload.endTime,
    room: payload.room.trim(),
    totalMarks: payload.totalMarks,
    preparation: payload.preparation,
    status: payload.status,
    syllabus: payload.syllabus?.trim() || "",
  };
}

// CREATE

export async function createExam(
  semesterId,
  payload
) {
  await delay();

  validateExamData(semesterId, payload);

  const exam = {
    id: nextExamId++,
    semesterId,
    ...normalizeExam(payload),
  };

  mockDatabase.exams.push(exam);

  return structuredClone(exam);
}

// READ

export async function getExams(semesterId) {
  await delay();

  return structuredClone(
    mockDatabase.exams.filter(
      (exam) => exam.semesterId === semesterId
    )
  );
}

// UPDATE

export async function updateExam(examId, payload) {
  await delay();

  const exam = mockDatabase.exams.find(
    (item) => item.id === examId
  );

  if (!exam) {
    throw new Error("Exam not found");
  }

  const updatedExam = {
    
    ...exam,
    ...payload,
  };
const linkedMark = mockDatabase.marks.find(
  (mark) => mark.examId === examId
);

if (
  linkedMark &&
  (
    updatedExam.subjectId !== exam.subjectId ||
    updatedExam.totalMarks !== exam.totalMarks ||
    updatedExam.status !== "completed"
  )
) {
  throw new Error(
    "Remove the linked marks record before changing the exam subject, maximum marks or completion status"
  );
}
  validateExamData(
    exam.semesterId,
    updatedExam,
    examId
  );

  Object.assign(
    exam,
    normalizeExam(updatedExam)
  );

  return structuredClone(exam);
}

// UPDATE PREPARATION

export async function updateExamPreparation(
  examId,
  preparation
) {
  return updateExam(examId, { preparation });
}

// DELETE

export async function deleteExam(examId) {
  await delay();

  const index = mockDatabase.exams.findIndex(
    (exam) => exam.id === examId
  );

  if (index === -1) {
    throw new Error("Exam not found");
  }

  const hasMarks = mockDatabase.marks.some(
    (mark) => mark.examId === examId
  );

  if (hasMarks) {
    throw new Error(
      "Cannot delete an exam containing marks"
    );
  }

  mockDatabase.exams.splice(index, 1);

  return { success: true };
}
let nextTimetableId =
  Math.max(
    0,
    ...mockDatabase.timetable.map((item) => item.id)
  ) + 1;

function validateTimetableData(
  semesterId,
  payload,
  excludedId = null
) {
  const subject = mockDatabase.subjects.find(
    (item) =>
      item.id === payload.subjectId &&
      item.semesterId === semesterId
  );

  if (!subject) {
    throw new Error("Invalid subject");
  }

  if (!weekDays.some(
    (day) => day.value === payload.day
  )) {
    throw new Error("Invalid weekday");
  }

  if (
    !isValidTime(payload.startTime) ||
    !isValidTime(payload.endTime)
  ) {
    throw new Error("Invalid class timing");
  }

  if (
    timeToMinutes(payload.endTime) <=
    timeToMinutes(payload.startTime)
  ) {
    throw new Error(
      "End time must be after start time"
    );
  }

  if (!payload.room?.trim()) {
    throw new Error("Room is required");
  }

  if (!classTypes.some(
    (item) => item.value === payload.type
  )) {
    throw new Error("Invalid class type");
  }

  const conflict = mockDatabase.timetable.find(
    (entry) =>
      entry.semesterId === semesterId &&
      entry.id !== excludedId &&
      hasTimeConflict(entry, payload)
  );

  if (conflict) {
    throw new Error(
      `Time conflict with another class (${conflict.startTime} - ${conflict.endTime})`
    );
  }
}

// CREATE

export async function createTimetableEntry(
  semesterId,
  payload
) {
  await delay();

  validateTimetableData(semesterId, payload);

  const entry = {
    id: nextTimetableId++,
    semesterId,
    subjectId: payload.subjectId,
    day: payload.day,
    startTime: payload.startTime,
    endTime: payload.endTime,
    room: payload.room.trim(),
    type: payload.type,
  };

  mockDatabase.timetable.push(entry);

  return structuredClone(entry);
}

// READ

export async function getTimetable(semesterId) {
  await delay();

  return structuredClone(
    mockDatabase.timetable.filter(
      (entry) => entry.semesterId === semesterId
    )
  );
}

// UPDATE

export async function updateTimetableEntry(
  entryId,
  payload
) {
  await delay();

  const entry = mockDatabase.timetable.find(
    (item) => item.id === entryId
  );

  if (!entry) {
    throw new Error("Timetable entry not found");
  }

  validateTimetableData(
    entry.semesterId,
    payload,
    entryId
  );

  Object.assign(entry, {
    subjectId: payload.subjectId,
    day: payload.day,
    startTime: payload.startTime,
    endTime: payload.endTime,
    room: payload.room.trim(),
    type: payload.type,
  });

  return structuredClone(entry);
}

// DELETE

export async function deleteTimetableEntry(entryId) {
  await delay();

  const index = mockDatabase.timetable.findIndex(
    (entry) => entry.id === entryId
  );

  if (index === -1) {
    throw new Error("Timetable entry not found");
  }

  mockDatabase.timetable.splice(index, 1);

  return { success: true };
}

let nextSemesterId =
  Math.max(
    0,
    ...mockDatabase.semesters.map(
      (item) => item.id
    )
  ) + 1;

// VALIDATION

function validateSemesterData(
  payload,
  excludedId = null
) {
  if (
    !Number.isInteger(payload.number) ||
    payload.number < 1 ||
    payload.number > 12
  ) {
    throw new Error("Invalid semester number");
  }

  if (!isValidAcademicYear(payload.academicYear)) {
    throw new Error(
      "Academic year must use YYYY-YYYY format"
    );
  }

  const duplicate = mockDatabase.semesters.some(
    (item) =>
      item.number === payload.number &&
      item.id !== excludedId
  );

  if (duplicate) {
    throw new Error(
      "This semester number already exists"
    );
  }
}

// CREATE

export async function createSemester(payload) {
  await delay();

  validateSemesterData(payload);

  const semester = {
    id: nextSemesterId++,
    number: payload.number,
    academicYear: payload.academicYear,
    status: "upcoming",
    sgpa: null,
  };

  mockDatabase.semesters.push(semester);

  return structuredClone(semester);
}

// UPDATE

export async function updateSemester(
  semesterId,
  payload
) {
  await delay();

  const semester = mockDatabase.semesters.find(
    (item) => item.id === semesterId
  );

  if (!semester) {
    throw new Error("Semester not found");
  }

  validateSemesterData(payload, semesterId);

  Object.assign(semester, {
    number: payload.number,
    academicYear: payload.academicYear,
  });

  return structuredClone(semester);
}

// ACTIVATE

export async function activateSemester(semesterId) {
  await delay();

  const semester = mockDatabase.semesters.find(
    (item) => item.id === semesterId
  );

  if (!semester) {
    throw new Error("Semester not found");
  }

  if (semester.status !== "upcoming") {
    throw new Error(
      "Only upcoming semesters can be activated"
    );
  }

  const activeSemester = mockDatabase.semesters.find(
    (item) => item.status === "active"
  );

  if (activeSemester) {
    throw new Error(
      "Finalize the current semester before activating another"
    );
  }

  semester.status = "active";

  mockDatabase.currentSemesterId = semester.id;

  return structuredClone(semester);
}

// FINALIZE

export async function finalizeSemester(
  semesterId,
  sgpa
) {
  await delay();

  const semester = mockDatabase.semesters.find(
    (item) => item.id === semesterId
  );

  if (!semester) {
    throw new Error("Semester not found");
  }

  if (semester.status !== "active") {
    throw new Error(
      "Only the active semester can be finalized"
    );
  }

  if (
    !Number.isFinite(sgpa) ||
    sgpa < 0 ||
    sgpa > 10
  ) {
    throw new Error(
      "SGPA must be between 0 and 10"
    );
  }

  semester.sgpa = Number(sgpa.toFixed(2));
  semester.status = "completed";

  mockDatabase.currentSemesterId = null;

  return structuredClone(semester);
}

// DELETE

export async function deleteSemester(semesterId) {
  await delay();

  const index = mockDatabase.semesters.findIndex(
    (item) => item.id === semesterId
  );

  if (index === -1) {
    throw new Error("Semester not found");
  }

  const semester = mockDatabase.semesters[index];

  if (semester.status === "active") {
    throw new Error(
      "The active semester cannot be deleted"
    );
  }

  if (semester.status === "completed") {
    throw new Error(
      "Completed academic semesters cannot be deleted"
    );
  }

  const relatedCollections = [
    "subjects",
    "attendanceRecords",
    "timetable",
    "exams",
    "marks",
    "assignments",
    "studyMaterials",
  ];

  const hasRelatedRecords = relatedCollections.some(
    (collection) =>
      (mockDatabase[collection] || []).some(
        (item) => item.semesterId === semesterId
      )
  );

  if (hasRelatedRecords) {
    throw new Error(
      "Cannot delete a semester containing academic records"
    );
  }

  mockDatabase.semesters.splice(index, 1);

  return { success: true };
}
