
import { useState } from "react";

import ConfirmDialog from "../ui/ConfirmDialog";

export default function DeleteConversationModal({
  conversation,
  onClose,
  onDelete,
}) {
  const [error, setError] = useState("");

  function handleDelete() {
    const deleted = onDelete(conversation.id);

    if (deleted) {
      onClose();
    } else {
      setError(
        "Stop the current AI generation before deleting."
      );
    }
  }

  return (
    <ConfirmDialog
      open={Boolean(conversation)}
      onClose={onClose}
      onConfirm={handleDelete}
      title="Delete Conversation"
      message={`Are you sure you want to delete "${conversation?.title}"? This action cannot be undone.`}
      error={error}
    />
  );
}
