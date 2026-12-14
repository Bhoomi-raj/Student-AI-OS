import {
  RefreshCw,
  Download,
} from "lucide-react";

import useAI from "../../hooks/useAI";

import {
  exportConversation,
} from "../../utils/aiUtils";

export default function ConversationActions() {
  const {
    activeConversation,
    messages,
    generating,
    regenerateResponse,
  } = useAI();

  if (!activeConversation || !messages.length) {
    return null;
  }

  const hasUserMessage = messages.some(
    (message) => message.role === "user"
  );

  const buttonClass = `
    inline-flex
    h-9
    w-9
    shrink-0
    items-center
    justify-center
    rounded-lg
    border
    border-border
    text-text-secondary
    transition-all
    duration-200
    hover:bg-primary-light
    hover:text-primary
    disabled:cursor-not-allowed
    disabled:opacity-40
  `;

  return (
    <div className="flex shrink-0 items-center gap-2">

      {/* REGENERATE RESPONSE */}

      <button
        type="button"
        onClick={() => regenerateResponse()}
        disabled={generating || !hasUserMessage}
        title="Regenerate response"
        aria-label="Regenerate response"
        className={buttonClass}
      >
        <RefreshCw
          size={17}
          className={generating ? "animate-spin" : ""}
        />
      </button>

      {/* EXPORT CHAT */}

      <button
        type="button"
        onClick={() => exportConversation(activeConversation)}
        title="Export chat"
        aria-label="Export chat"
        className={buttonClass}
      >
        <Download size={17} />
      </button>

    </div>
  );
}