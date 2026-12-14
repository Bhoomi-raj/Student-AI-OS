import apiClient, { getApiError } from "./apiClient";

const BASE_URL = "/api/v1/ai";

async function request(
  method,
  path,
  data,
  params,
  signal
) {
  try {
    const response = await apiClient({
      method,
      url: `${BASE_URL}${path}`,
      data,
      params,
      signal,
      timeout: 90000,
    });

    return response.data;
  } catch (error) {
    if (
      signal?.aborted ||
      error.code === "ERR_CANCELED"
    ) {
      throw new DOMException(
        "Aborted",
        "AbortError"
      );
    }

    throw new Error(getApiError(error));
  }
}

// AI AVAILABILITY

export const getAIAvailability = () =>
  request("GET", "/chat/availability");

// CONVERSATIONS

export const getConversations = (
  page = 1,
  pageSize = 50
) =>
  request("GET", "/conversations", undefined, {
    page,
    page_size: pageSize,
  });

export const getConversation = (id) =>
  request("GET", `/conversations/${id}`);

export const createConversation = (payload) =>
  request("POST", "/conversations", payload);

export const updateConversation = (id, payload) =>
  request("PATCH", `/conversations/${id}`, payload);

export const deleteConversation = (id) =>
  request("DELETE", `/conversations/${id}`);

export const pinConversation = (id, isPinned) =>
  request("PATCH", `/conversations/${id}/pin`, {
    is_pinned: isPinned,
  });

export const archiveConversation = (id, isArchived) =>
  request("PATCH", `/conversations/${id}/archive`, {
    is_archived: isArchived,
  });

// MESSAGES

export const getMessages = (
  conversationId,
  page = 1,
  pageSize = 50
) =>
  request(
    "GET",
    `/conversations/${conversationId}/messages`,
    undefined,
    {
      page,
      page_size: pageSize,
    }
  );

export const deleteMessage = (id) =>
  request("DELETE", `/messages/${id}`);

export const updateMessageFeedback = (id, feedback) =>
  request("PATCH", `/messages/${id}/feedback`, {
    feedback,
  });

// AI CHAT
export async function sendAIMessage({
  message,
  conversationId = null,
  conversationType = "general",
  allowExternalProcessing = false,
  includeStudentContext = false,
  includeConversationHistory = false,
  signal,
}) {
  if (!message?.trim()) {
    throw new Error("Message cannot be empty");
  }

  if (!allowExternalProcessing) {
    throw new Error(
      "External AI processing requires consent"
    );
  }

  return request(
    "POST",
    "/chat",
    {
      conversation_id: conversationId,
      message: message.trim(),
      conversation_type: conversationType,
      allow_external_processing:
        allowExternalProcessing,
      include_student_context:
        includeStudentContext,
      include_conversation_history:
        includeConversationHistory,
    },
    undefined,
    signal
  );
}

// RECOMMENDATIONS

export const getRecommendations = () =>
  request("GET", "/recommendations");

export const generateRecommendations = (
  maxRecommendations = 5
) =>
  request("POST", "/recommendations/generate", {
    max_recommendations: maxRecommendations,
  });

export const updateRecommendationStatus = (
  id,
  status
) =>
  request(
    "PATCH",
    `/recommendations/${id}/status`,
    { status }
  );

export const deleteRecommendation = (id) =>
  request("DELETE", `/recommendations/${id}`);

// STATISTICS

export async function getAIStatistics() {
  const [conversations, messages, recommendations] =
    await Promise.all([
      request("GET", "/conversations/statistics"),
      request("GET", "/messages/statistics"),
      request("GET", "/recommendations/statistics"),
    ]);

  return {
    conversations,
    messages,
    recommendations,
  };
}