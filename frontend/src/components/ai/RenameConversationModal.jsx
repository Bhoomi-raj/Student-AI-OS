
import { useState } from "react";

import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Button from "../ui/Button";

export default function RenameConversationModal({
  conversation,
  onClose,
  onRename,
}) {
  const [title, setTitle] = useState(
    conversation?.title || ""
  );

  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    if (!title.trim()) {
      setError("Conversation title is required.");
      return;
    }

    const renamed = onRename(
      conversation.id,
      title
    );

    if (renamed) {
      onClose();
    } else {
      setError("Unable to rename conversation.");
    }
  }

  return (
    <Modal
      open={Boolean(conversation)}
      onClose={onClose}
      title="Rename Conversation"
      description="Give this conversation a meaningful name."
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <Input
          label="Conversation title"
          value={title}
          maxLength={100}
          required
          error={error}
          onChange={(event) => {
            setTitle(event.target.value);
            setError("");
          }}
        />

        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            onClick={onClose}
          >
            Cancel
          </Button>

          <Button type="submit">
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
