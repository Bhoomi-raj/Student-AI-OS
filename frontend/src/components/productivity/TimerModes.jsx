import {
  focusModes,
} from "../../constants/focusOptions";

function TimerModes({
  mode,
  onChange,
  disabled = false,
}) {
  return (
    <div className="grid grid-cols-3 gap-1 bg-background rounded-xl p-1.5">

      {focusModes.map((item) => (

        <button
          key={item.value}
          type="button"
          disabled={disabled}
          aria-pressed={mode === item.value}
          onClick={() => onChange(item.value)}
          className={`px-2 py-3 rounded-lg text-xs sm:text-sm font-medium transition-colors disabled:opacity-60 ${
            mode === item.value
              ? "bg-primary text-white shadow-sm"
              : "text-text-secondary hover:bg-primary-light"
          }`}
        >
          {item.label}
        </button>

      ))}

    </div>
  );
}

export default TimerModes;