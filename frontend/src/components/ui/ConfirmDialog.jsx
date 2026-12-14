import { TriangleAlert } from "lucide-react";

import Modal from "./Modal";
import Button from "./Button";

function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "Confirm deletion",
  message,
  loading = false,
  error,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      busy={loading}
    >

      <div className="w-14 h-14 rounded-xl
        bg-danger-light flex items-center
        justify-center mb-4">

        <TriangleAlert
          size={28}
          className="text-danger"
        />

      </div>

      <p className="text-sm text-text-secondary leading-relaxed">
        {message}
      </p>

      {error && (
        <p role="alert" className="text-sm text-danger mt-3">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3 mt-6">

        <Button
          variant="outline"
          onClick={onClose}
          disabled={loading}
        >
          Cancel
        </Button>

        <Button
          variant="danger"
          onClick={onConfirm}
          disabled={loading}
        >
          {loading ? "Deleting..." : "Delete"}
        </Button>

      </div>

    </Modal>
  );
}

export default ConfirmDialog;