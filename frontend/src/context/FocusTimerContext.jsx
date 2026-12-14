
import {
  createContext,
  useState,
  useEffect,
  useRef,
} from "react";

import {
  defaultFocusSettings,
  focusModes,
} from "../constants/focusOptions";

import {
  getModeDuration,
  getRemainingSeconds,
  validateFocusSettings,
} from "../utils/focusUtils";

import {
  createFocusSession,
} from "../services/productivityService";

import {
  getLocalDate,
} from "../utils/attendanceUtils";

export const FocusTimerContext =
  createContext(null);

export function FocusTimerProvider({ children }) {
  const [settings, setSettings] = useState({
    ...defaultFocusSettings,
  });

  const [mode, setMode] = useState("focus");

  const [remaining, setRemaining] = useState(
    defaultFocusSettings.focusDuration * 60
  );

  const [status, setStatus] = useState("idle");

  const [completedSessions, setCompletedSessions] =
    useState(0);

  const [selectedTask, setSelectedTask] =
    useState(null);

  const [sessionVersion, setSessionVersion] =
    useState(0);

  const [error, setError] = useState("");

  const [failedSession, setFailedSession] =
    useState(null);

  const [recording, setRecording] = useState(false);

  const endTimeRef = useRef(null);

  const sessionRef = useRef(null);

  const completionLock = useRef(false);

  const recordingLock = useRef(false);

  const totalSeconds = getModeDuration(
    mode,
    settings
  );

  async function recordSession(payload) {
    if (recordingLock.current) return;

    recordingLock.current = true;

    setRecording(true);
    setError("");

    try {
      await createFocusSession(payload);

      setFailedSession(null);

      setSessionVersion(
        (previous) => previous + 1
      );
    } catch (error) {
      setFailedSession(payload);

      setError(
        error.message ||
        "Unable to record focus session"
      );
    } finally {
      recordingLock.current = false;
      setRecording(false);
    }
  }

  async function completeTimer() {
    if (completionLock.current) return;

    completionLock.current = true;

    endTimeRef.current = null;

    setRemaining(0);
    setStatus("completed");

    if (mode === "focus" && sessionRef.current) {
      setCompletedSessions(
        (previous) => previous + 1
      );

      await recordSession({
        ...sessionRef.current,

        date: getLocalDate(),
      });
    }
  }

  useEffect(() => {
    if (status !== "running") return;

    function tick() {
      if (endTimeRef.current === null) return;

      const seconds = getRemainingSeconds(
        endTimeRef.current
      );

      setRemaining(seconds);

      if (seconds === 0) {
        completeTimer();
      }
    }

    const interval = setInterval(tick, 250);

    document.addEventListener(
      "visibilitychange",
      tick
    );

    tick();

    return () => {
      clearInterval(interval);

      document.removeEventListener(
        "visibilitychange",
        tick
      );
    };
  }, [status, mode]);

  function startTimer() {
    if (
      status === "running" ||
      status === "completed" ||
      recordingLock.current ||
      failedSession ||
      remaining <= 0
    ) {
      return;
    }

    if (status === "idle") {
      completionLock.current = false;

      if (mode === "focus") {
        sessionRef.current = {
          focusSessionId: crypto.randomUUID(),

          title:
            selectedTask?.title ||
            "Focus Session",

          taskId: selectedTask?.id ?? null,

          category:
            selectedTask?.category ||
            "other",

          durationMinutes:
            settings.focusDuration,
        };
      }
    }

    endTimeRef.current =
      Date.now() + remaining * 1000;

    setStatus("running");
  }

  function pauseTimer() {
    if (status !== "running") return;

    const seconds = getRemainingSeconds(
      endTimeRef.current
    );

    if (seconds === 0) {
      completeTimer();
      return;
    }

    setRemaining(seconds);

    endTimeRef.current = null;

    setStatus("paused");
  }

  function resetTimer() {
    if (
      recordingLock.current ||
      failedSession
    ) return;

    endTimeRef.current = null;
    sessionRef.current = null;
    completionLock.current = false;

    setRemaining(
      getModeDuration(mode, settings)
    );

    setStatus("idle");
    setError("");
  }

  function changeMode(nextMode) {
    if (
      !focusModes.some(
        (item) => item.value === nextMode
      ) ||
      status === "running" ||
      status === "paused" ||
      recordingLock.current ||
      failedSession
    ) {
      return;
    }

    endTimeRef.current = null;
    sessionRef.current = null;
    completionLock.current = false;

    setMode(nextMode);

    setRemaining(
      getModeDuration(nextMode, settings)
    );

    setStatus("idle");
  }

  function nextSession() {
    if (status !== "completed") return;

    if (mode === "focus") {
      const longBreakRequired =
        completedSessions > 0 &&
        completedSessions %
          settings.sessionsBeforeLongBreak === 0;

      changeMode(
        longBreakRequired
          ? "long_break"
          : "short_break"
      );
    } else {
      changeMode("focus");
    }
  }

  function updateSettings(payload) {
    if (
      status === "running" ||
      status === "paused" ||
      recordingLock.current ||
      failedSession
    ) {
      throw new Error(
        "Finish or reset the current session first"
      );
    }

    const normalized = {
      focusDuration: Number(
        payload.focusDuration
      ),

      shortBreakDuration: Number(
        payload.shortBreakDuration
      ),

      longBreakDuration: Number(
        payload.longBreakDuration
      ),

      sessionsBeforeLongBreak: Number(
        payload.sessionsBeforeLongBreak
      ),
    };

    validateFocusSettings(normalized);

    setSettings(normalized);

    setRemaining(
      getModeDuration(mode, normalized)
    );

    setStatus("idle");

    sessionRef.current = null;
    completionLock.current = false;
  }

  function selectTask(task) {
    if (status !== "idle") return;

    setSelectedTask(task);
  }

  function retryRecording() {
    if (failedSession) {
      return recordSession(failedSession);
    }
  }

  const value = {
    settings,
    mode,
    status,
    remaining,
    totalSeconds,
    completedSessions,
    selectedTask,
    sessionVersion,
    error,
    recording,
    failedSession,

    startTimer,
    pauseTimer,
    resetTimer,
    changeMode,
    nextSession,
    updateSettings,
    selectTask,
    retryRecording,
  };

  return (
    <FocusTimerContext.Provider value={value}>
      {children}
    </FocusTimerContext.Provider>
  );
}

export default FocusTimerProvider;
