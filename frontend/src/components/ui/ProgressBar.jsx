const colors = {
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
};

function ProgressBar({
  value = 0,
  max = 100,
  variant = "primary",
  showLabel = false,
  className = "",
}) {
  const percentage =
    max > 0
      ? Math.min(100, Math.max(0, (value / max) * 100))
      : 0;

  return (
    <div className={className}>

      {showLabel && (
        <div className="flex justify-end mb-1">
          <span className="text-xs font-medium text-text-secondary">
            {Math.round(percentage)}%
          </span>
        </div>
      )}

      <div
        role="progressbar"
        aria-label="Progress"
        aria-valuenow={Math.round(percentage)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full bg-slate-100 rounded-full overflow-hidden"
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ${colors[variant]}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

    </div>
  );
}

export default ProgressBar;