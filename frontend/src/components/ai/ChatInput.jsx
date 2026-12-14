
import { useState } from "react";

import {
  Send,
  Square,
  Sparkles,
} from "lucide-react";

import {
  aiModes,
  AI_MAX_MESSAGE_LENGTH,
} from "../../constants/aiOptions";

function ChatInput({
  onSend,
  onStop,
  generating,
  mode,
}) {
  const [message, setMessage] = useState("");

  const selectedMode = aiModes.find(
    (item) => item.id === mode
  );

  async function handleSubmit(event) {
    event?.preventDefault();

    const content = message.trim();

    if (!content || generating) return;

    setMessage("");

    const accepted = await onSend(content);

    if (!accepted) {
      setMessage((current) => current || content);
    }
  }

  function handleKeyDown(event) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();

      handleSubmit();
    }
  }

  return (
    <div className="shrink-0 border-t border-border bg-surface p-3">

      <form
        onSubmit={handleSubmit}
        className="max-w-3xl mx-auto"
      >

        <div className="border border-border rounded-2xl p-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary-light">

          <textarea
            value={message}
            onChange={(event) =>
              setMessage(event.target.value)
            }
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about your studies..."
            aria-label="Message AI Assistant"
            rows={1}
            maxLength={AI_MAX_MESSAGE_LENGTH}
            className="w-full resize-none outline-none bg-transparent text-sm p-1"
          />

          <div className="flex items-center justify-between gap-3 mt-2">

            <div className="flex items-center gap-2 min-w-0 text-xs text-text-secondary">

              <Sparkles
                size={16}
                className="text-primary shrink-0"
              />

              <span className="truncate">
                {selectedMode?.label}
              </span>

            </div>

            {generating ? (
              <button
                type="button"
                onClick={onStop}
                aria-label="Stop generating"
                className="p-3 rounded-xl bg-sidebar text-white"
              >

                <Square size={18} />

              </button>
            ) : (
              <button
                type="submit"
                disabled={!message.trim()}
                aria-label="Send message"
                className="p-3 rounded-xl bg-primary hover:bg-primary-hover text-white disabled:opacity-40 disabled:cursor-not-allowed"
              >

                <Send size={18} />

              </button>
            )}

          </div>

        </div>

        <p className="text-xs text-text-muted text-center mt-3">

          Demo responses are predefined.
          Verify important information.

        </p>

      </form>

    </div>
  );
}

export default ChatInput;
