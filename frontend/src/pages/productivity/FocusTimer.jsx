
import { useState } from "react";

import {
  Settings2,
  Lightbulb,
  CircleCheck,
  RotateCcw,
} from "lucide-react";

import useFocusTimer from "../../hooks/useFocusTimer";
import useProductivity from "../../hooks/useProductivity";

import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";

import TimerCircle from "../../components/productivity/TimerCircle";
import TimerModes from "../../components/productivity/TimerModes";
import TimerControls from "../../components/productivity/TimerControls";
import FocusSettings from "../../components/productivity/FocusSettings";
import FocusTaskSelector from "../../components/productivity/FocusTaskSelector";
import FocusStats from "../../components/productivity/FocusStats";
import FocusHistory from "../../components/productivity/FocusHistory";

function FocusTimer() {
  const { data } = useProductivity();

  const timer = useFocusTimer();

  const [settingsOpen, setSettingsOpen] =
    useState(false);

  const timerActive =
    timer.status === "running" ||
    timer.status === "paused";

  const blocked =
    timer.recording ||
    Boolean(timer.failedSession);

  const cycleLength =
    timer.settings.sessionsBeforeLongBreak;

  const cycleProgress =
    timer.completedSessions === 0
      ? 0
      : (
          timer.completedSessions % cycleLength ||
          cycleLength
        );

  const selectedTask = timer.selectedTask;

  const validSelectedTask =
    !selectedTask ||
    data.tasks.some(
      (task) =>
        task.id === selectedTask.id &&
        task.status !== "completed"
    );

  function handleStart() {
    if (
      timer.status === "idle" &&
      timer.mode === "focus" &&
      !validSelectedTask
    ) {
      return;
    }

    timer.startTimer();
  }

  return (
    <div className="space-y-6 min-w-0">

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h2 className="text-xl font-bold">
            Focus Timer
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Stay focused and eliminate distractions.
          </p>

        </div>

        <Button
          variant="outline"
          icon={Settings2}
          disabled={timerActive || blocked}
          onClick={() => setSettingsOpen(true)}
        >
          Timer Settings
        </Button>

      </div>

      {/* STATISTICS */}

      <FocusStats
        sessions={data.studySessions}
      />

      {/* TIMER AND INFORMATION */}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        <Card className="xl:col-span-2 space-y-6">

          <TimerModes
            mode={timer.mode}
            onChange={timer.changeMode}
            disabled={timerActive || blocked}
          />

          <TimerCircle
            remaining={timer.remaining}
            totalSeconds={timer.totalSeconds}
            mode={timer.mode}
            status={timer.status}
          />

          <TimerControls
            status={timer.status}
            onStart={handleStart}
            onPause={timer.pauseTimer}
            onReset={timer.resetTimer}
            onNext={timer.nextSession}
            disabled={blocked}
          />

          {/* CYCLE PROGRESS */}

          <div className="flex flex-col items-center gap-3">

            <div className="flex flex-wrap justify-center gap-2">

              {Array.from(
                { length: cycleLength },
                (_, index) => (

                  <div
                    key={index}
                    className={`w-3.5 h-3.5 rounded-full ${
                      index < cycleProgress
                        ? "bg-primary"
                        : "bg-slate-200"
                    }`}
                  />

                )
              )}

            </div>

            <p className="text-xs text-text-secondary">

              {cycleProgress} of {cycleLength}
              {" focus sessions in current cycle"}

            </p>

          </div>

          {/* SESSION COMPLETION */}

          {timer.status === "completed" && (
            <div
              role="status"
              className="flex items-center gap-3 bg-success-light text-success rounded-xl p-4 text-sm"
            >

              <CircleCheck size={20} />

              {timer.recording
                ? "Recording your focus session..."
                : timer.failedSession
                ? "Session completed. Recording needs retry."
                : timer.mode === "focus"
                ? "Great work! Focus session recorded."
                : "Break completed. Ready to focus again?"}

            </div>
          )}

          {timer.error && (

            <div
              role="alert"
              className="bg-danger-light text-danger rounded-xl p-4 space-y-3"
            >

              <p className="text-sm">
                {timer.error}
              </p>

              <Button
                variant="outline"
                icon={RotateCcw}
                disabled={timer.recording}
                onClick={timer.retryRecording}
              >
                Retry Recording
              </Button>

            </div>

          )}

          {/* TASK LINK */}

          <div className="border-t border-border pt-5">

            <FocusTaskSelector
              tasks={data.tasks}
              selectedTask={selectedTask}
              onSelect={timer.selectTask}
              disabled={
                timer.status !== "idle" ||
                blocked
              }
            />

            {!validSelectedTask &&
              timer.status === "idle" && (

              <p className="text-xs text-danger mt-2">
                Select another task or clear the
                unavailable task before starting.
              </p>

            )}

          </div>

        </Card>

        {/* SIDE INFORMATION */}

        <div className="space-y-6">

          <Card>

            <h3 className="font-semibold mb-4">
              Session Settings
            </h3>

            <div className="space-y-4 text-sm">

              {[
                [
                  "Focus Duration",
                  timer.settings.focusDuration,
                ],
                [
                  "Short Break",
                  timer.settings.shortBreakDuration,
                ],
                [
                  "Long Break",
                  timer.settings.longBreakDuration,
                ],
              ].map(([label, value]) => (

                <div
                  key={label}
                  className="flex justify-between gap-2"
                >

                  <span className="text-text-secondary">
                    {label}
                  </span>

                  <span className="font-medium">
                    {value} min
                  </span>

                </div>

              ))}

            </div>

            <div className="border-t border-border mt-4 pt-4">

              <p className="text-xs text-text-secondary">
                Completed focus sessions
              </p>

              <p className="text-2xl font-bold mt-1">
                {timer.completedSessions}
              </p>

            </div>

          </Card>

          <Card>

            <div className="flex items-center gap-2 mb-4">

              <Lightbulb
                size={20}
                className="text-warning"
              />

              <h3 className="font-semibold">
                Focus Tips
              </h3>

            </div>

            <ul className="space-y-3 text-sm text-text-secondary">

              <li>
                Choose one task before starting.
              </li>

              <li>
                Keep your phone away from your desk.
              </li>

              <li>
                Avoid switching between tasks.
              </li>

              <li>
                Take a proper break between sessions.
              </li>

              <li>
                Review what you accomplished.
              </li>

            </ul>

          </Card>

        </div>

      </div>

      {/* HISTORY */}

      <FocusHistory
        sessions={data.studySessions}
      />

      {/* SETTINGS MODAL */}

      <Modal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Focus Timer Settings"
        description="Customize your focus and break durations."
      >

        {settingsOpen && (

          <FocusSettings
            settings={timer.settings}
            onCancel={() => setSettingsOpen(false)}
            onSave={(payload) => {
              timer.updateSettings(payload);

              setSettingsOpen(false);
            }}
          />

        )}

      </Modal>

    </div>
  );
}

export default FocusTimer;
