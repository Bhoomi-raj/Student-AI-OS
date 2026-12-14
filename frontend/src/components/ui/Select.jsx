import { useId } from "react";

function Select({
  label,
  options = [],
  error,
  ...props
}) {
  const id = useId();

  return (
    <div className="space-y-1.5">

      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>

      <select
        {...props}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="w-full border border-border
          rounded-lg bg-surface px-3 py-2.5
          text-sm outline-none focus:border-primary
          focus:ring-2 focus:ring-primary/20"
      >

        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}

      </select>

      {error && (
        <p id={`${id}-error`} className="text-xs text-danger">
          {error}
        </p>
      )}

    </div>
  );
}

export default Select;