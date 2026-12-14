import { useId } from "react";

function Input({
  label,
  error,
  className = "",
  ...props
}) {
  const id = useId();

  return (
    <div className={`space-y-1.5 ${className}`}>

      <label
        htmlFor={id}
        className="text-sm font-medium"
      >
        {label}

        {props.required && (
          <span className="text-danger"> *</span>
        )}
      </label>

      <input
        {...props}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full rounded-lg border
          bg-surface px-3 py-2.5 text-sm
          outline-none focus:ring-2
          focus:ring-primary/20
          ${
            error
              ? "border-danger"
              : "border-border focus:border-primary"
          }`}
      />

      {error && (
        <p id={`${id}-error`} className="text-xs text-danger">
          {error}
        </p>
      )}

    </div>
  );
}

export default Input;