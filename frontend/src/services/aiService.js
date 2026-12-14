import * as api from "./aiApiService";

const MODE_MAP = {
  general: "general",
  academic: "academic",
  career: "career",
  planner: "study_planning",
  summarizer: "general",
  quiz: "general",
};

const MODE_INSTRUCTIONS = {
  summarizer:
    "Summarize the following content clearly:\n\n",

  quiz:
    "Create a practice quiz from the following topic:\n\n",
};

export function getConversationType(mode) {
  return MODE_MAP[mode] || "general";
}

export async function sendAIMessage({
  message,
  mode = "general",
  conversationId = null,
  allowExternalProcessing = false,
  includeStudentContext = false,
  includeConversationHistory = false,
  signal,
}) {
  signal?.throwIfAborted();

  const text =
    (MODE_INSTRUCTIONS[mode] || "") +
    message.trim();

  const response = await api.sendAIMessage({
    message: text,
    conversationId,
    conversationType: getConversationType(mode),
    allowExternalProcessing,
    includeStudentContext,
    includeConversationHistory,
    signal,
  });

  signal?.throwIfAborted();

  return {
    content: response.assistant_message.content,

    conversationId:
      response.conversation.conversation_id,

    userMessage: response.user_message,

    assistantMessage: response.assistant_message,

    model: response.model_name,

    isMock: false,

    contextUsed:
      response.included_domains || [],

    createdAt:
      response.assistant_message.created_at,
  };
}