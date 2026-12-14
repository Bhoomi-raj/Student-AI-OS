
import {
  createContext,
  useState,
  useEffect,
  useRef,
  
} from "react";

import {
  createExam,
updateExam,
deleteExam,
updateExamPreparation,
  getSemesters,
  getAcademicData,

  createSubject,
  updateSubject,
  deleteSubject,

  createAttendance,
  updateAttendance,
  deleteAttendance,

  createTimetableEntry,
  updateTimetableEntry,
  deleteTimetableEntry,
  createMark,
updateMark,
deleteMark,
createAssignment,
updateAssignment,
deleteAssignment,
updateAssignmentStatus,
createMaterial,
updateMaterial,
deleteMaterial,
toggleMaterialBookmark, 
createSemester,
updateSemester,
deleteSemester,
activateSemester,
finalizeSemester,
} from "../services/academicService";

export const AcademicContext = createContext(null);

export function AcademicProvider({ children }) {
  const [semesters, setSemesters] = useState([]);

  const [selectedSemesterId, setSelectedSemesterId] =
    useState(null);

  const [data, setData] = useState(null);

  const [semestersLoading, setSemestersLoading] =
    useState(true);

  const [dataLoading, setDataLoading] =
    useState(false);

  const [semesterError, setSemesterError] =
    useState(null);

  const [dataError, setDataError] =
    useState(null);

  const [saving, setSaving] = useState(false);

  const [retryCount, setRetryCount] = useState(0);

  const mutationLock = useRef(false);

  // FETCH SEMESTERS

  useEffect(() => {
    let cancelled = false;

    async function fetchSemesters() {
      try {
        setSemestersLoading(true);
        setSemesterError(null);

        const response = await getSemesters();

        if (cancelled) return;

        setSemesters(response);

        setSelectedSemesterId((previousId) => {
          const exists = response.some(
            (semester) => semester.id === previousId
          );

          if (exists) return previousId;

          const activeSemester = response.find(
            (semester) => semester.status === "active"
          );

          return (
            activeSemester?.id ??
            response[0]?.id ??
            null
          );
        });
      } catch (error) {
        if (!cancelled) {
          setSemesterError(
            error.message || "Failed to load semesters"
          );
        }
      } finally {
        if (!cancelled) {
          setSemestersLoading(false);
        }
      }
    }

    fetchSemesters();

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  // FETCH ACADEMIC DATA

  useEffect(() => {
    if (semestersLoading || semesterError) return;

    if (selectedSemesterId === null) {
      setData(null);
      setDataLoading(false);
      return;
    }

    let cancelled = false;

    async function fetchAcademicData() {
      try {
        setDataLoading(true);
        setDataError(null);

        const response = await getAcademicData(
          selectedSemesterId
        );

        if (!cancelled) {
          setData(response);
        }
      } catch (error) {
        if (!cancelled) {
          setData(null);

          setDataError(
            error.message ||
            "Failed to load academic data"
          );
        }
      } finally {
        if (!cancelled) {
          setDataLoading(false);
        }
      }
    }

    fetchAcademicData();

    return () => {
      cancelled = true;
    };
  }, [
    selectedSemesterId,
    semestersLoading,
    semesterError,
    retryCount,
  ]);

  // SEMESTER SELECTION

  function selectSemester(semesterId) {
    if (mutationLock.current || semestersLoading) {
      return;
    }

    const semester = semesters.find(
      (item) =>
        String(item.id) === String(semesterId)
    );

    if (
      !semester ||
      semester.id === selectedSemesterId
    ) {
      return;
    }

    setData(null);
    setDataLoading(true);
    setDataError(null);

    setSelectedSemesterId(semester.id);
  }

  // RETRY

  function retry() {
    if (mutationLock.current) return;

    setSemesterError(null);
    setDataError(null);
    setSemestersLoading(true);

    setRetryCount((previous) => previous + 1);
  }

  // REFRESH DATA

  async function refreshAcademicData() {
    if (selectedSemesterId === null) {
      return null;
    }

    const updatedData = await getAcademicData(
      selectedSemesterId
    );

    setData(updatedData);

    return updatedData;
  }

  // COMMON MUTATION HANDLER

  async function executeMutation(operation) {
    if (mutationLock.current) {
      throw new Error(
        "Another academic operation is in progress"
      );
    }

    if (
      selectedSemesterId === null ||
      semestersLoading ||
      dataLoading ||
      !data ||
      semesterError ||
      dataError
    ) {
      throw new Error("Academic data is not ready");
    }

    mutationLock.current = true;
    setSaving(true);

    try {
      const result = await operation();

      try {
        await refreshAcademicData();
      } catch {
        setDataError(
          "Changes were saved, but data could not be refreshed. Please retry."
        );
      }

      return result;
    } finally {
      mutationLock.current = false;
      setSaving(false);
    }
  }

  // SUBJECT CRUD

  async function addSubject(payload) {
    return executeMutation(() =>
      createSubject(selectedSemesterId, payload)
    );
  }

  async function editSubject(subjectId, payload) {
    return executeMutation(() =>
      updateSubject(subjectId, payload)
    );
  }

  async function removeSubject(subjectId) {
    return executeMutation(() =>
      deleteSubject(subjectId)
    );
  }

  // ATTENDANCE CRUD

  async function addAttendance(payload) {
    return executeMutation(() =>
      createAttendance(selectedSemesterId, payload)
    );
  }

  async function editAttendance(recordId, payload) {
    return executeMutation(() =>
      updateAttendance(recordId, payload)
    );
  }

  async function removeAttendance(recordId) {
    return executeMutation(() =>
      deleteAttendance(recordId)
    );
  }

  // TIMETABLE CRUD

  async function addTimetableEntry(payload) {
    return executeMutation(() =>
      createTimetableEntry(
        selectedSemesterId,
        payload
      )
    );
  }

  async function editTimetableEntry(entryId, payload) {
    return executeMutation(() =>
      updateTimetableEntry(entryId, payload)
    );
  }

  async function removeTimetableEntry(entryId) {
    return executeMutation(() =>
      deleteTimetableEntry(entryId)
    );
  }

  // CONTEXT VALUE
// MARKS CRUD

async function addMark(payload) {
  return executeMutation(() =>
    createMark(selectedSemesterId, payload)
  );
}

async function editMark(markId, payload) {
  return executeMutation(() =>
    updateMark(markId, payload)
  );
}

async function removeMark(markId) {
  return executeMutation(() =>
    deleteMark(markId)
  );
}
// ASSIGNMENT CRUD

async function addAssignment(payload) {
  return executeMutation(() =>
    createAssignment(
      selectedSemesterId,
      payload
    )
  );
}

async function editAssignment(
  assignmentId,
  payload
) {
  return executeMutation(() =>
    updateAssignment(assignmentId, payload)
  );
}

async function removeAssignment(assignmentId) {
  return executeMutation(() =>
    deleteAssignment(assignmentId)
  );
}

async function changeAssignmentStatus(
  assignmentId,
  status
) {
  return executeMutation(() =>
    updateAssignmentStatus(
      assignmentId,
      status
    )
  );
}
// STUDY MATERIALS

async function addMaterial(payload) {
  return executeMutation(() =>
    createMaterial(selectedSemesterId, payload)
  );
}

async function editMaterial(materialId, payload) {
  return executeMutation(() =>
    updateMaterial(materialId, payload)
  );
}

async function removeMaterial(materialId) {
  return executeMutation(() =>
    deleteMaterial(materialId)
  );
}

async function bookmarkMaterial(materialId) {
  return executeMutation(() =>
    toggleMaterialBookmark(materialId)
  );
}

// SEMESTER MANAGEMENT

async function executeSemesterMutation(operation) {
  if (mutationLock.current) {
    throw new Error(
      "Another academic operation is in progress"
    );
  }

  if (semestersLoading || dataLoading) {
    throw new Error("Academic data is loading");
  }

  mutationLock.current = true;
  setSaving(true);

  try {
    const result = await operation();

    try {
      const updatedSemesters = await getSemesters();

      setSemesters(updatedSemesters);

      const selectedExists = updatedSemesters.some(
        (item) => item.id === selectedSemesterId
      );

      const activeSemester = updatedSemesters.find(
        (item) => item.status === "active"
      );

      const nextSelectedId = selectedExists
        ? selectedSemesterId
        : activeSemester?.id ??
          updatedSemesters[0]?.id ??
          null;

      if (nextSelectedId !== selectedSemesterId) {
        setData(null);
        setDataLoading(nextSelectedId !== null);
        setSelectedSemesterId(nextSelectedId);
      } else if (nextSelectedId !== null) {
        const updatedData = await getAcademicData(
          nextSelectedId
        );

        setData(updatedData);
      } else {
        setData(null);
      }
    } catch {
      setDataError(
        "Changes were saved, but academic data could not be refreshed. Please retry."
      );
    }

    return result;
  } finally {
    mutationLock.current = false;
    setSaving(false);
  }
}

async function addSemester(payload) {
  return executeSemesterMutation(() =>
    createSemester(payload)
  );
}

async function editSemester(semesterId, payload) {
  return executeSemesterMutation(() =>
    updateSemester(semesterId, payload)
  );
}

async function removeSemester(semesterId) {
  return executeSemesterMutation(() =>
    deleteSemester(semesterId)
  );
}

async function setActiveSemester(semesterId) {
  return executeSemesterMutation(() =>
    activateSemester(semesterId)
  );
}

async function completeSemester(semesterId) {
  return executeSemesterMutation(() =>
    finalizeSemester(semesterId)
  );
}
// EXAM CRUD

async function addExam(payload) {
  return executeMutation(() =>
    createExam(selectedSemesterId, payload)
  );
}

async function editExam(examId, payload) {
  return executeMutation(() =>
    updateExam(examId, payload)
  );
}

async function removeExam(examId) {
  return executeMutation(() =>
    deleteExam(examId)
  );
}

async function changeExamPreparation(
  examId,
  preparation
) {
  return executeMutation(() =>
    updateExamPreparation(examId, preparation)
  );
}
  const value = {
    // Exams
addExam,
editExam,
removeExam,
changeExamPreparation,
    // Semester Management
addSemester,
editSemester,
removeSemester,
setActiveSemester,
completeSemester,
    // Study Materials
addMaterial,
editMaterial,
removeMaterial,
bookmarkMaterial,
    // Assignments
addAssignment,
editAssignment,
removeAssignment,
changeAssignmentStatus,
    semesters,
    selectedSemesterId,
    selectSemester,
    // Marks
addMark,
editMark,
removeMark,
    data,

    loading:
      semestersLoading ||
      (!semesterError && dataLoading),

    semestersLoading,
    dataLoading,

    error: semesterError || dataError,
    retry,
    saving,

    refreshAcademicData,

    // Subjects
    addSubject,
    editSubject,
    removeSubject,

    // Attendance
    addAttendance,
    editAttendance,
    removeAttendance,

    // Timetable
    addTimetableEntry,
    editTimetableEntry,
    removeTimetableEntry,
  };

  return (
    <AcademicContext.Provider value={value}>
      {children}
    </AcademicContext.Provider>
  );
}

export default AcademicProvider;
