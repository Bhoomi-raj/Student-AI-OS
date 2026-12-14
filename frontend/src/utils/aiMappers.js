export function mapConversation(item) {
  return {
    id: item.conversation_id,
    title: item.title,
    type: item.conversation_type,
    model: item.model_name,
    summary: item.summary ?? "",

    pinned: Boolean(item.is_pinned),
    archived: Boolean(item.is_archived),

    lastMessageAt: item.last_message_at,
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  };
}

export function mapMessage(item) {
  return {
    id: item.message_id,
    conversationId: item.conversation_id,

    role: item.role,
    content: item.content,

    model: item.model_name,
    tokenCount: item.token_count,
    responseTime: item.response_time_ms,

    feedback: item.feedback,
    status: item.status,

    createdAt: item.created_at,
    updatedAt: item.updated_at,
  };
}

export function mapRecommendation(item) {
  return {
    id: item.recommendation_id,

    title: item.title,
    description: item.description,

    type: item.recommendation_type,
    priority: item.priority,

    confidence:
      item.confidence_score == null
        ? null
        : Number(item.confidence_score),

    status: item.status,
    feedback: item.feedback,

    expiresAt: item.expires_at,
    completedAt: item.completed_at,
    createdAt: item.created_at,
  };
}

export function mapChatResponse(response) {
  return {
    conversation: mapConversation(
      response.conversation
    ),

    userMessage: mapMessage(
      response.user_message
    ),

    assistantMessage: mapMessage(
      response.assistant_message
    ),

    intent: response.detected_intent,
    contextUsed: response.context_used,
    includedDomains: response.included_domains,

    model: response.model_name,
    totalTokens: response.total_tokens,
    responseTime: response.response_time_ms,

    generatedAt: response.generated_at,
  };
}