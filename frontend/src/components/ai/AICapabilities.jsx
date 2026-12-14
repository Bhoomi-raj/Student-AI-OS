
import {
  aiModes,
} from "../../constants/aiOptions";

function AICapabilities({
  mode,
  onChange,
  disabled = false,
}) {
  return (
    <div className="space-y-2">

      <p className="text-xs font-semibold uppercase tracking-wider text-text-muted px-2">
        AI Capabilities
      </p>

      {aiModes.map((item) => {
        const Icon = item.icon;

        const selected = mode === item.id;

        return (
          <button
            key={item.id}
            type="button"
            disabled={disabled}
            aria-pressed={selected}
            onClick={() => onChange(item.id)}
            title={item.description}
            className={`flex items-center gap-3 w-full text-left p-3 rounded-lg text-sm transition-colors disabled:opacity-50 ${
              selected
                ? "bg-primary-light text-primary font-medium"
                : "text-text-secondary hover:bg-background"
            }`}
          >

            <Icon size={18} className="shrink-0" />

            <span>{item.label}</span>

          </button>
        );
      })}

    </div>
  );
}

export default AICapabilities;
