
import { ShieldCheck } from "lucide-react";

import {
  contextCategories,
} from "../../constants/contextOptions";

export default function ContextSelector({
  settings,
  onToggleContext,
  onToggleCategory,
  disabled = false,
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck
            size={19}
            className="text-primary"
          />

          <div>
            <h4 className="text-sm font-semibold">
              Student Context
            </h4>

            <p className="text-xs text-text-secondary">
              Personalize AI assistance
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-label="Enable student context"
          aria-checked={settings.enabled}
          disabled={disabled}
          onClick={onToggleContext}
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50 ${
            settings.enabled
              ? "bg-primary"
              : "bg-slate-300"
          }`}
        >
          <span
            className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform ${
              settings.enabled
                ? "translate-x-5"
                : "translate-x-0"
            }`}
          />
        </button>
      </div>

      <div className="space-y-2">
        {contextCategories.map((category) => {
          const Icon = category.icon;

          return (
            <label
              key={category.id}
              className={`flex items-center gap-3 rounded-lg border border-border p-3 ${
                settings.enabled
                  ? ""
                  : "opacity-50"
              }`}
            >
              <Icon
                size={18}
                className="shrink-0 text-primary"
              />

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">
                  {category.label}
                </p>

                <p className="text-xs text-text-secondary">
                  {category.description}
                </p>
              </div>

              <input
                type="checkbox"
                checked={settings[category.id]}
                disabled={
                  disabled || !settings.enabled
                }
                onChange={() =>
                  onToggleCategory(category.id)
                }
                className="h-4 w-4 accent-primary"
              />
            </label>
          );
        })}
      </div>

      <p className="text-xs leading-relaxed text-text-muted">
        Only enabled categories are used for new
        context-aware responses. Existing chat history
        is not deleted when context is disabled.
      </p>
    </div>
  );
}
