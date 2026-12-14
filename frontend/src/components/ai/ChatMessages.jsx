import { useEffect, useRef } from "react";

import ChatMessage from "./ChatMessage";
import TypingIndicator from "./TypingIndicator";

function ChatMessages({
  messages,
  generating,
  conversationId,
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;

    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, generating, conversationId]);

  return (
    <div
      ref={containerRef}
      className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden overscroll-contain px-4 sm:px-6 py-5"
    >
      <div
        className="max-w-4xl mx-auto space-y-6"
        role="log"
        aria-live="polite"
      >
        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            message={message}
          />
        ))}

        {generating && <TypingIndicator />}
      </div>
    </div>
  );
}

export default ChatMessages;