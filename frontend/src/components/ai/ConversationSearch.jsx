
import { Search, X } from "lucide-react";

import { aiModes } from "../../constants/aiOptions";

export default function ConversationSearch({
  query,
  onQueryChange,
  category,
  onCategoryChange,
}) {
  return (
    <div className="space-y-3">
      <div className="relative">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
        />

        <input
          type="text"
          aria-label="Search conversations"
          placeholder="Search conversations..."
          value={query}
          onChange={(event) =>
            onQueryChange(event.target.value)
          }
          className="w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-8 text-sm outline-none focus:border-primary"
        />

        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onQueryChange("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-text-muted"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <select
        aria-label="Conversation category"
        value={category}
        onChange={(event) =>
          onCategoryChange(event.target.value)
        }
        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-secondary outline-none focus:border-primary"
      >
        <option value="all">All conversations</option>

        {aiModes.map((mode) => (
          <option key={mode.id} value={mode.id}>
            {mode.label}
          </option>
        ))}
      </select>
    </div>
  );
}
