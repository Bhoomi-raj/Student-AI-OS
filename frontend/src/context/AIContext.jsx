import {
  createContext,
  useState,
  useRef,
  useEffect,
} from "react";

import {
  aiModes,
  AI_MAX_MESSAGE_LENGTH,
} from "../constants/aiOptions";

import {
  sortConversations,
} from "../utils/aiUtils";

import {
  sendAIMessage,
} from "../services/aiService";

import {
  loadBackendConversations,
  loadBackendMessages,
  normalizeMessage,
  renameBackendConversation,
  pinBackendConversation,
  deleteBackendConversation,
} from "../services/aiConversationService";

import useStudentContext from "../hooks/useStudentContext";
import useAuth from "../hooks/useAuth";

export const AIContext = createContext(null);

export function AIProvider({ children }) {
  const { user } = useAuth();

  const userId = user?.id;

  const [conversations, setConversations] =
    useState([]);

  const [
    activeConversationId,
    setActiveConversationId,
  ] = useState(null);

  const [mode, setMode] = useState("general");

  const [
    pendingConversationId,
    setPendingConversationId,
  ] = useState(null);

  const [error, setError] = useState("");

  const [storageError, setStorageError] =
    useState("");

  const requestRef = useRef(null);

  const sessionRef = useRef(0);

  const selectionRef = useRef(0);

  const {
    context: studentContext,
    settings: contextSettings,
    loading: contextLoading,
    error: contextError,
    refreshContext: refreshStudentContext,
    toggleContext: toggleStudentContext,
    toggleCategory: toggleContextCategory,
  } = useStudentContext();

  const activeConversation =
    conversations.find(
      (item) =>
        item.id === activeConversationId
    ) || null;

  const messages =
    activeConversation?.messages || [];

  const generating =
    pendingConversationId !== null;

  // Load authenticated user's conversations

  useEffect(() => {
    let cancelled = false;

    sessionRef.current += 1;

    requestRef.current?.abort();

    requestRef.current = null;

    setConversations([]);
    setActiveConversationId(null);
    setPendingConversationId(null);
    setError("");
    setStorageError("");

    if (!userId) return;

    async function load() {
      try {
        const data =
          await loadBackendConversations();

        if (!cancelled) {
          setConversations(data);
        }
      } catch (err) {
        if (!cancelled) {
          setStorageError(err.message);
        }
      }
    }

    load();

    return () => {
      cancelled = true;

      sessionRef.current += 1;

      requestRef.current?.abort();
    };
  }, [userId]);

  // New conversation

  function newConversation() {
    if (requestRef.current) return false;

    selectionRef.current += 1;

    setActiveConversationId(null);
    setError("");

    return true;
  }

  // Select conversation

  async function selectConversation(id) {
    if (requestRef.current) return false;

    id = String(id);

    const conversation = conversations.find(
      (item) => item.id === id
    );

    if (!conversation) return false;

    const session = sessionRef.current;

    const selection = ++selectionRef.current;

    setActiveConversationId(id);
    setMode(conversation.mode);
    setError("");

    try {
      const data =
        await loadBackendMessages(id);

      if (
        session !== sessionRef.current ||
        selection !== selectionRef.current ||
        requestRef.current
      ) {
        return false;
      }

      setConversations((previous) =>
        previous.map((item) =>
          item.id === id
            ? { ...item, messages: data }
            : item
        )
      );

      return true;
    } catch (err) {
      if (session === sessionRef.current) {
        setError(err.message);
      }

      return false;
    }
  }

  // Change assistant mode

  function changeMode(nextMode) {
    if (requestRef.current) return false;

    if (
      !aiModes.some(
        (item) => item.id === nextMode
      )
    ) {
      return false;
    }

    selectionRef.current += 1;

    setMode(nextMode);

    if (
      activeConversation?.mode !== nextMode
    ) {
      setActiveConversationId(null);
    }

    setError("");

    return true;
  }

  // Rename conversation

  async function renameConversation(id, title) {
    if (requestRef.current) return false;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 100
    ) {
      return false;
    }

    const session = sessionRef.current;

    try {
      await renameBackendConversation(
        id,
        title
      );

      if (session !== sessionRef.current) {
        return false;
      }

      setConversations((previous) =>
        previous.map((item) =>
          item.id === String(id)
            ? {
                ...item,
                title: title.trim(),
              }
            : item
        )
      );

      return true;
    } catch (err) {
      if (session === sessionRef.current) {
        setError(err.message);
      }

      return false;
    }
  }

  // Pin conversation

  async function toggleConversationPin(id) {
    if (requestRef.current) return false;

    const conversation = conversations.find(
      (item) => item.id === String(id)
    );

    if (!conversation) return false;

    const session = sessionRef.current;

    try {
      const pinned = !conversation.pinned;

      await pinBackendConversation(
        id,
        pinned
      );

      if (session !== sessionRef.current) {
        return false;
      }

      setConversations((previous) =>
        previous.map((item) =>
          item.id === String(id)
            ? { ...item, pinned }
            : item
        )
      );

      return true;
    } catch (err) {
      if (session === sessionRef.current) {
        setError(err.message);
      }

      return false;
    }
  }

  // Delete conversation

  async function deleteConversation(id) {
    if (requestRef.current) return false;

    const session = sessionRef.current;

    try {
      await deleteBackendConversation(id);

      if (session !== sessionRef.current) {
        return false;
      }

      selectionRef.current += 1;

      setConversations((previous) =>
        previous.filter(
          (item) => item.id !== String(id)
        )
      );

      if (
        activeConversationId === String(id)
      ) {
        setActiveConversationId(null);
      }

      return true;
    } catch (err) {
      if (session === sessionRef.current) {
        setError(err.message);
      }

      return false;
    }
  }

  // Send message

  async function sendMessage(
    content,
    requestedMode
  ) {
    if (!userId || requestRef.current) {
      return false;
    }

    if (
      typeof content !== "string" ||
      !content.trim()
    ) {
      return false;
    }

    const text = content.trim();

    if (text.length > AI_MAX_MESSAGE_LENGTH) {
      setError("Message is too long.");
      return false;
    }

    const selectedMode =
      requestedMode || mode;

    if (
      !aiModes.some(
        (item) => item.id === selectedMode
      )
    ) {
      setError("Invalid assistant mode.");
      return false;
    }

    // Explicit consent before external processing

    const consent = window.confirm(
      "Send this message to the configured external AI provider?"
    );

    if (!consent) return false;

    const conversationId =
      activeConversation?.mode === selectedMode
        ? activeConversation.id
        : null;

    const includeHistory =
      Boolean(conversationId) &&
      window.confirm(
        "Allow the AI provider to receive recent conversation history?"
      );

    // Backend currently supports a global
    // context flag, not individual categories.

    const allCategoriesEnabled =
      contextSettings?.enabled === true &&
      ["academic", "productivity", "career"]
        .every(
          (key) =>
            contextSettings[key] === true
        );

    const includeContext =
      allCategoriesEnabled &&
      window.confirm(
        "Allow relevant academic, productivity and career records to be processed by the external AI provider?"
      );

    const controller = new AbortController();

    const session = sessionRef.current;

    selectionRef.current += 1;

    requestRef.current = controller;

    setPendingConversationId(
      conversationId || "new"
    );

    setMode(selectedMode);
    setError("");

    try {
      const response = await sendAIMessage({
        message: text,
        mode: selectedMode,
        conversationId,
        allowExternalProcessing: true,
        includeStudentContext: includeContext,
        includeConversationHistory:
          includeHistory,
        signal: controller.signal,
      });

      if (
        controller.signal.aborted ||
        session !== sessionRef.current
      ) {
        return false;
      }

      const id = String(
        response.conversationId
      );

      const newMessages = [
        normalizeMessage(
          response.userMessage
        ),
        {
          ...normalizeMessage(
            response.assistantMessage
          ),

          contextUsed:
            response.contextUsed || [],
        },
      ];

      setConversations((previous) => {
        const existing = previous.find(
          (item) => item.id === id
        );

        if (existing) {
          return previous.map((item) =>
            item.id === id
              ? {
                  ...item,

                  messages: [
                    ...item.messages,
                    ...newMessages,
                  ],

                  updatedAt:
                    new Date().toISOString(),
                }
              : item
          );
        }

        return [
          {
            id,
            title: text.slice(0, 60),
            mode: selectedMode,
            pinned: false,
            messages: newMessages,
            createdAt:
              new Date().toISOString(),
            updatedAt:
              new Date().toISOString(),
          },
          ...previous,
        ];
      });

      setActiveConversationId(id);

      return true;
    } catch (err) {
      if (
        err.name !== "AbortError" &&
        session === sessionRef.current
      ) {
        setError(err.message);
      }

      return false;
    } finally {
      if (
        requestRef.current === controller
      ) {
        requestRef.current = null;

        setPendingConversationId(null);
      }
    }
  }

  // Regenerate by sending a follow-up request.
  // Preserve existing database messages.

  async function regenerateResponse() {
    if (
      requestRef.current ||
      !activeConversation
    ) {
      return false;
    }

    const lastUserMessage =
      activeConversation.messages
        .findLast(
          (item) => item.role === "user"
        );

    if (!lastUserMessage) return false;

    return sendMessage(
      lastUserMessage.content,
      activeConversation.mode
    );
  }

  function stopGeneration() {
    requestRef.current?.abort();
  }

  function clearError() {
    setError("");
  }

  function handleToggleStudentContext() {
    if (!requestRef.current) {
      toggleStudentContext();
    }
  }

  function handleToggleContextCategory(category) {
    if (!requestRef.current) {
      toggleContextCategory(category);
    }
  }

  const value = {
    conversations:
      sortConversations(conversations),

    activeConversation,
    activeConversationId,
    messages,
    mode,
    generating,
    pendingConversationId,
    error,
    storageError,

    newConversation,
    selectConversation,
    changeMode,
    renameConversation,
    toggleConversationPin,
    deleteConversation,

    sendMessage,
    regenerateResponse,
    stopGeneration,
    clearError,

    studentContext,
    contextSettings,
    contextLoading,
    contextError,
    refreshStudentContext,

    toggleStudentContext:
      handleToggleStudentContext,

    toggleContextCategory:
      handleToggleContextCategory,
  };

  return (
    <AIContext.Provider value={value}>
      {children}
    </AIContext.Provider>
  );
}

export default AIProvider;