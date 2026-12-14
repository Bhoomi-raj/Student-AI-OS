
import { useEffect, useRef } from "react";
import { X } from "lucide-react";

import Sidebar from "./Sidebar";
import useLayout from "../../hooks/useLayout";

function MobileSidebar() {
  const {
    mobileOpen,
    closeMobileSidebar,
  } = useLayout();

  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (mobileOpen && !dialog.open) {
      dialog.showModal();
    } else if (!mobileOpen && dialog.open) {
      dialog.close();
    }
  }, [mobileOpen]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");

    function handleResize(event) {
      if (event.matches) {
        closeMobileSidebar();
      }
    }

    media.addEventListener("change", handleResize);

    return () => {
      media.removeEventListener("change", handleResize);
    };
  }, [closeMobileSidebar]);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Mobile navigation"
      onClose={closeMobileSidebar}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closeMobileSidebar();
        }
      }}
      className="fixed inset-y-0 left-0 right-auto
        m-0 h-dvh max-h-none w-60 max-w-full
        bg-sidebar text-white p-0
        backdrop:bg-black/50"
    >

      <button
        type="button"
        onClick={closeMobileSidebar}
        aria-label="Close navigation"
        className="absolute top-2 right-2 z-10
          p-1 rounded-md hover:bg-slate-700"
      >
        <X size={16} />
      </button>

      <Sidebar mobile />

    </dialog>
  );
}

export default MobileSidebar;
