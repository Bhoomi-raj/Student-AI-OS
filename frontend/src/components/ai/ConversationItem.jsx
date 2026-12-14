
import {
  MessageSquare,
  Pin,
  PinOff,
  Pencil,
  Trash2,
  Download,
} from "lucide-react";

import { aiModes } from "../../constants/aiOptions";

export default function ConversationItem({
  conversation,
  active,
  disabled,
  onSelect,
  onRename,
  onPin,
  onDelete,
  onExport,
}) {
  const mode = aiModes.find(
    (item) => item.id === conversation.mode
  );

  return (
    <div
      className={`group rounded-lg border transition-colors ${
        active
          ? "border-primary/20 bg-primary-light"
          : "border-transparent hover:bg-background"
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={active}
        className="flex w-full items-start gap-3 p-3 text-left"
      >
        <MessageSquare
          size={17}
          className={
            active
              ? "mt-0.5 shrink-0 text-primary"
              : "mt-0.5 shrink-0 text-text-muted"
          }
        />

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-text-primary">
            {conversation.title}
          </p>

          <p className="mt-1 text-xs text-text-secondary">
            {mode?.label || "General Assistant"}
          </p>
        </div>

        {conversation.pinned && (
          <Pin size={13} className="text-primary" />
        )}
      </button>

      <div className="flex items-center justify-end gap-1 px-2 pb-2">
        <button
          type="button"
          title="Rename conversation"
          aria-label="Rename conversation"
          onClick={onRename}
          className="rounded-md p-1.5 text-text-muted hover:bg-surface hover:text-primary"
        >
          <Pencil size={14} />
        </button>

        <button
          type="button"
          title={conversation.pinned ? "Unpin" : "Pin"}
          aria-label={conversation.pinned ? "Unpin" : "Pin"}
          onClick={onPin}
          className="rounded-md p-1.5 text-text-muted hover:bg-surface hover:text-primary"
        >
          {conversation.pinned ? (
            <PinOff size={14} />
          ) : (
            <Pin size={14} />
          )}
        </button>

        <button
          type="button"
          title="Export conversation"
          aria-label="Export conversation"
          onClick={onExport}
          className="rounded-md p-1.5 text-text-muted hover:bg-surface hover:text-primary"
        >
          <Download size={14} />
        </button>

        <button
          type="button"
          title="Delete conversation"
          aria-label="Delete conversation"
          disabled={disabled}
          onClick={onDelete}
          className="rounded-md p-1.5 text-text-muted hover:bg-danger-light hover:text-danger disabled:opacity-40"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
