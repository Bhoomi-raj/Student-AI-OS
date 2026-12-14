
const STORAGE_KEY = "student-ai-os-conversations-v1";

export function loadConversations(fallback = []) {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored === null) {
      return structuredClone(fallback);
    }

    const parsed = JSON.parse(stored);

    if (!Array.isArray(parsed)) {
      return structuredClone(fallback);
    }

    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.title === "string" &&
        Array.isArray(item.messages)
    );
  } catch {
    return structuredClone(fallback);
  }
}

export function saveConversations(conversations) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(conversations)
    );

    return true;
  } catch {
    return false;
  }
}
