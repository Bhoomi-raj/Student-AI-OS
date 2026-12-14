import {
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
} from "lucide-react";

import Button from "../ui/Button";

function TimerControls({
  status,
  onStart,
  onPause,
  onReset,
  onNext,
  disabled = false,
}) {
  return (
    <div className="flex flex-wrap justify-center items-center gap-3">

      {status === "completed" ? (

        <Button
          icon={ArrowRight}
          size="lg"
          disabled={disabled}
          onClick={onNext}
        >
          Next Session
        </Button>

      ) : status === "running" ? (

        <Button
          icon={Pause}
          size="lg"
          disabled={disabled}
          onClick={onPause}
          className="min-w-36"
        >
          Pause
        </Button>

      ) : (

        <Button
          icon={Play}
          size="lg"
          disabled={disabled}
          onClick={onStart}
          className="min-w-36"
        >
          {status === "paused"
            ? "Resume"
            : "Start Timer"}
        </Button>

      )}

      <Button
        variant="outline"
        size="lg"
        icon={RotateCcw}
        disabled={disabled}
        onClick={onReset}
      >
        Reset
      </Button>

    </div>
  );
}

export default TimerControls;