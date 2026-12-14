import * as api from "./aiApiService";

const MODE_MAP = {
  general: "general",
  academic: "academic",
  career: "career",
  productivity: "planner",
  study_planning: "planner",
  coding: "general",
};

export function normalizeMessage(item) {
  return {
    id: String(item.message_id),

    role: item.role,
    content: item.content,

    createdAt: item.created_at,

    model: item.model_name,
    feedback: item.feedback,
    status: item.status,

    isMock: false,
    contextUsed: [],
  };
}

export function normalizeConversation(
  item,
  messages = []
) {
  return {
    id: String(item.conversation_id),

    title: item.title,

    mode:
      MODE_MAP[item.conversation_type] ||
      "general",

    pinned: Boolean(item.is_pinned),
    archived: Boolean(item.is_archived),

    messages: messages.map(normalizeMessage),

    createdAt: item.created_at,
    updatedAt: item.updated_at,
  };
}

function extractItems(response) {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response?.items)) {
    return response.items;
  }

  throw new Error(
    "Unexpected conversation API response"
  );
}

export async function loadBackendConversations() {
  const response = await api.getConversations();

  const conversations = extractItems(response);

  return conversations
    .filter((item) => !item.is_archived)
    .map((item) =>
      normalizeConversation(item)
    );
}

export async function loadBackendMessages(id) {
  const response = await api.getMessages(id);

  return extractItems(response)
    .map(normalizeMessage)
    .sort(
      (a, b) =>
        new Date(a.createdAt) -
        new Date(b.createdAt)
    );
}

export async function renameBackendConversation(
  id,
  title
) {
  return api.updateConversation(id, {
    title: title.trim(),
  });
}

export async function pinBackendConversation(
  id,
  pinned
) {
  return api.pinConversation(id, pinned);
}

export async function deleteBackendConversation(id) {
  return api.deleteConversation(id);
}