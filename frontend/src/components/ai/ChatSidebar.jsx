
import { useMemo, useState } from "react";

import {
  Plus,
  X,
  MessageSquare,
  Pin,
} from "lucide-react";

import useAI from "../../hooks/useAI";

import Button from "../ui/Button";

import AICapabilities from "./AICapabilities";

import ConversationSearch from "./ConversationSearch";
import ConversationItem from "./ConversationItem";
import RenameConversationModal from "./RenameConversationModal";
import DeleteConversationModal from "./DeleteConversationModal";

import {
  searchConversations,
  exportConversation,
} from "../../utils/aiUtils";

export default function ChatSidebar({ onClose }) {
  const {
    conversations,
    activeConversationId,
    mode,
    generating,
    storageError,
    newConversation,
    selectConversation,
    changeMode,
    renameConversation,
    toggleConversationPin,
    deleteConversation,
  } = useAI();

  const [query, setQuery] = useState("");

  const [category, setCategory] = useState("all");

  const [renameTarget, setRenameTarget] =
    useState(null);

  const [deleteTarget, setDeleteTarget] =
    useState(null);

  const filteredConversations = useMemo(
    () =>
      searchConversations(
        conversations,
        query,
        category
      ),
    [conversations, query, category]
  );

  const pinnedConversations =
    filteredConversations.filter(
      (conversation) => conversation.pinned
    );

  const recentConversations =
    filteredConversations.filter(
      (conversation) => !conversation.pinned
    );

  function renderConversation(conversation) {
    return (
      <ConversationItem
        key={conversation.id}
        conversation={conversation}
        active={
          activeConversationId === conversation.id
        }
        disabled={generating}
        onSelect={() => {
          selectConversation(conversation.id);
          onClose?.();
        }}
        onRename={() => setRenameTarget(conversation)}
        onPin={() =>
          toggleConversationPin(conversation.id)
        }
        onDelete={() => setDeleteTarget(conversation)}
        onExport={() =>
          exportConversation(conversation)
        }
      />
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      {/* SIDEBAR HEADER */}

      <div className="space-y-4 border-b border-border p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-text-primary">
            AI Workspace
          </h3>

          {onClose && (
            <button
              type="button"
              aria-label="Close sidebar"
              onClick={onClose}
              className="rounded-lg p-1.5 text-text-secondary hover:bg-background lg:hidden"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <Button
          icon={Plus}
          disabled={generating}
          className="w-full"
          onClick={() => {
            newConversation();
            onClose?.();
          }}
        >
          New Conversation
        </Button>

        <ConversationSearch
          query={query}
          onQueryChange={setQuery}
          category={category}
          onCategoryChange={setCategory}
        />
      </div>

      {/* CONVERSATION HISTORY */}

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-3">
        {pinnedConversations.length > 0 && (
          <section>
            <div className="mb-2 flex items-center gap-2 px-2">
              <Pin size={13} className="text-primary" />

              <h4 className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                Pinned
              </h4>
            </div>

            <div className="space-y-1">
              {pinnedConversations.map(renderConversation)}
            </div>
          </section>
        )}

        <section>
          <h4 className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Recent Conversations
          </h4>

          <div className="space-y-1">
            {recentConversations.map(renderConversation)}
          </div>
        </section>

        {filteredConversations.length === 0 && (
          <div className="py-8 text-center">
            <MessageSquare
              size={28}
              className="mx-auto mb-3 text-text-muted"
            />

            <p className="text-sm text-text-secondary">
              No conversations found
            </p>
          </div>
        )}
      </div>

      {/* ASSISTANT MODES */}

      <div className="max-h-[40%] overflow-y-auto border-t border-border p-3">
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-secondary">
          Assistant Modes
        </h4>

        <AICapabilities
          mode={mode}
          onChange={changeMode}
          disabled={generating}
        />
      </div>

      {/* STORAGE STATUS */}

      <div className="border-t border-border p-3">
        <p
          role={storageError ? "alert" : undefined}
          className={`text-center text-xs ${
            storageError
              ? "text-danger"
              : "text-text-muted"
          }`}
        >
          {storageError ||
            "Demo Mode · Chats saved locally"}
        </p>
      </div>

      {/* MODALS */}

      {renameTarget && (
        <RenameConversationModal
          key={renameTarget.id}
          conversation={renameTarget}
          onClose={() => setRenameTarget(null)}
          onRename={renameConversation}
        />
      )}

      {deleteTarget && (
        <DeleteConversationModal
          conversation={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDelete={deleteConversation}
        />
      )}
    </div>
  );
}
