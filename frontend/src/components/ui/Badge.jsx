const variants = {
  primary: "bg-primary-light text-primary",
  success: "bg-success-light text-emerald-800",
  warning: "bg-warning-light text-amber-800",
  danger: "bg-danger-light text-red-800",
  info: "bg-info-light text-sky-800",
  neutral: "bg-slate-100 text-slate-600",
};

function Badge({
  children,
  variant = "neutral",
  className = "",
}) {
  return (
    <span
      className={`inline-flex items-center rounded-md
        px-2.5 py-1 text-xs font-medium
        ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export default Badge;