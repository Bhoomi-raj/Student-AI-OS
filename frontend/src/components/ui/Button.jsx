const variants = {
  primary:
    "bg-primary text-white hover:bg-primary-hover",

  secondary:
    "bg-primary-light text-primary hover:bg-blue-200",

  outline:
    "border border-border bg-surface text-text-primary hover:bg-background",

  ghost:
    "text-text-secondary hover:bg-background",

  danger:
    "bg-danger text-white hover:bg-red-700",

  white:
    "bg-white text-primary hover:bg-blue-50",
};

const sizes = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

function Button({
  children,
  variant = "primary",
  size = "md",
  icon: Icon,
  className = "",
  disabled = false,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2
        rounded-lg font-medium transition-colors
        focus-visible:outline-2 focus-visible:outline-offset-2
        focus-visible:outline-primary
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]}
        ${sizes[size]}
        ${className}`}
      {...props}
    >
      {Icon && <Icon size={16} />}
      {children}
    </button>
  );
}

export default Button;