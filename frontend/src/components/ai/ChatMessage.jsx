
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  User,
  Sparkles,
  Copy,
  Check,
} from "lucide-react";

import {
  formatMessageTime,
} from "../../utils/aiUtils";

function ChatMessage({ message }) {
  const [copied, setCopied] = useState(false);

  const [copyError, setCopyError] = useState(false);

  const isUser = message.role === "user";

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(
        message.content
      );

      setCopied(true);
      setCopyError(false);
    } catch {
      setCopyError(true);
    }
  }

  return (
    <article className={`flex items-start gap-3 ${
      isUser ? "flex-row-reverse" : ""
    }`}>

      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
        isUser
          ? "bg-primary text-white"
          : "bg-primary-light text-primary"
      }`}>

        {isUser
          ? <User size={18} />
          : <Sparkles size={18} />}

      </div>

      <div className={`min-w-0 max-w-[85%] sm:max-w-[80%] ${
        isUser ? "items-end" : "items-start"
      } flex flex-col`}>

        <p className="text-xs font-medium text-text-secondary mb-2">
          {isUser ? "You" : "Student AI"}
        </p>

        <div className={`rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-wrap break-words ${
          isUser
            ? "bg-primary text-white rounded-tr-sm"
            : "bg-background text-text-primary border border-border rounded-tl-sm"
        }`}>

          {isUser ? (
  message.content
) : (
  <div className="ai-markdown">
    <ReactMarkdown remarkPlugins={[remarkGfm]}>
      {message.content}
    </ReactMarkdown>
  </div>
)}

        </div>

        <div className="flex items-center gap-3 mt-2">

          <span className="text-xs text-text-muted">
            {formatMessageTime(message.createdAt)}
          </span>

          {!isUser && (
            <button
              type="button"
              onClick={copyMessage}
              aria-label="Copy assistant response"
              className="flex items-center gap-1 text-xs text-text-muted hover:text-primary"
            >

              {copied
                ? <Check size={14} />
                : <Copy size={14} />}

              {copied ? "Copied" : "Copy"}

            </button>
          )}

        </div>

        {copyError && (
          <p className="text-xs text-danger mt-1">
            Unable to copy response.
          </p>
        )}

      </div>

    </article>
  );
}

export default ChatMessage;
