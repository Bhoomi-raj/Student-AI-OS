
import { useEffect, useRef } from "react";
import { X } from "lucide-react";

function Modal({
  open,
  onClose,
  title,
  description,
  children,
  busy = false,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) onClose();
      }}
      onClick={(event) => {
        if (
          event.target === event.currentTarget &&
          !busy
        ) {
          onClose();
        }
      }}
      className="fixed inset-0 m-auto
        w-[calc(100%-2rem)] max-w-lg
        max-h-[90dvh] overflow-y-auto
        bg-surface rounded-2xl shadow-xl
        p-0 backdrop:bg-black/50"
    >
      <div className="p-5 sm:p-6">

        <div className="flex items-start
          justify-between gap-4 mb-6">

          <div>
            <h2 className="text-xl font-bold">
              {title}
            </h2>

            {description && (
              <p className="text-sm text-text-secondary mt-1">
                {description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close modal"
            className="p-2 rounded-lg
              text-text-secondary hover:bg-background
              disabled:opacity-50"
          >
            <X size={20} />
          </button>

        </div>

        {children}

      </div>
    </dialog>
  );
}

export default Modal;
