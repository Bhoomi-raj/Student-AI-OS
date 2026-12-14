
import {
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

import {
  suggestedPrompts,
  aiModes,
} from "../../constants/aiOptions";

function ChatWelcome({
  mode,
  onPrompt,
  disabled = false,
}) {
  const selectedMode = aiModes.find(
    (item) => item.id === mode
  );

  return (
    <div className="flex flex-col items-center justify-center min-h-full max-w-2xl mx-auto py-10 px-4">

      <div className="bg-primary-light text-primary p-5 rounded-2xl mb-6">
        <Sparkles size={42} />
      </div>

      <h2 className="text-2xl sm:text-3xl font-bold text-center">
        How can I help you today?
      </h2>

      <p className="text-sm text-text-secondary text-center mt-3 max-w-md">
        Learn smarter, organize your studies and
        prepare for your future career.
      </p>

      <span className="mt-4 text-xs font-medium text-primary bg-primary-light rounded-full px-3 py-1.5">
        {selectedMode?.label || "General Assistant"}
      </span>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full mt-8">

        {suggestedPrompts.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              onClick={() =>
                onPrompt(item.prompt, item.mode)
              }
              className="group border border-border rounded-xl p-4 text-left hover:border-primary hover:bg-primary-light/30 transition-colors disabled:opacity-50"
            >

              <div className="flex items-center justify-between">

                <Icon
                  size={22}
                  className="text-primary"
                />

                <ArrowUpRight
                  size={16}
                  className="text-text-muted group-hover:text-primary"
                />

              </div>

              <h3 className="font-semibold text-sm mt-3">
                {item.title}
              </h3>

              <p className="text-xs text-text-secondary mt-1">
                {item.description}
              </p>

            </button>
          );
        })}

      </div>

    </div>
  );
}

export default ChatWelcome;
