
export function generateAIId() {
  return crypto.randomUUID();
}

export function generateConversationTitle(message) {
  const text = message.trim().replace(/\s+/g, " ");

  return text.length > 45
    ? `${text.slice(0, 45)}...`
    : text || "New Conversation";
}

export function sortConversations(conversations = []) {
  return [...conversations].sort((a, b) => {
    const pinDifference =
      Number(Boolean(b.pinned)) -
      Number(Boolean(a.pinned));

    if (pinDifference !== 0) {
      return pinDifference;
    }

    return new Date(b.updatedAt) -
      new Date(a.updatedAt);
  });
}

export function formatMessageTime(timestamp) {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function createChatMessage(role, content) {
  return {
    id: generateAIId(),
    role,
    content,
    createdAt: new Date().toISOString(),
  };
}

export function createConversation(mode = "general") {
  const now = new Date().toISOString();

  return {
    id: generateAIId(),
    title: "New Conversation",
    mode,
    pinned: false,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function searchConversations(
  conversations = [],
  query = "",
  category = "all"
) {
  const search = query.trim().toLowerCase();

  return sortConversations(
    conversations.filter((conversation) => {
      const matchesCategory =
        category === "all" ||
        conversation.mode === category;

      const matchesSearch =
        !search ||
        conversation.title.toLowerCase().includes(search) ||
        conversation.messages.some((message) =>
          String(message.content ?? "")
            .toLowerCase()
            .includes(search)
        );

      return matchesCategory && matchesSearch;
    })
  );
}

export function exportConversation(conversation) {
  if (!conversation) return;

  const content = [
    `Student AI OS`,
    `Conversation: ${conversation.title}`,
    `Category: ${conversation.mode}`,
    `Created: ${conversation.createdAt}`,
    "",
    ...conversation.messages.map(
      (message) =>
        `${message.role === "user" ? "Student" : "AI Assistant"}:\n` +
        `${message.content}\n`
    ),
  ].join("\n");

  const blob = new Blob([content], {
    type: "text/plain;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);

  const anchor = document.createElement("a");

  const filename = conversation.title
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .slice(0, 80);

  anchor.href = url;
  anchor.download = `${filename || "conversation"}.txt`;

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
