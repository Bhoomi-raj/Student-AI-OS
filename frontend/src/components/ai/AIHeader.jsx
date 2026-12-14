
import {
  Sparkles,
  PanelLeft,
} from "lucide-react";

function AIHeader({ onToggleSidebar }) {
  return (
    <div className="flex items-center justify-between gap-3">

      <div className="flex items-center gap-3">

        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle conversation sidebar"
          className="lg:hidden p-2 rounded-lg hover:bg-primary-light"
        >
          <PanelLeft size={22} />
        </button>

        <div className="bg-primary-light text-primary p-3 rounded-xl">
          <Sparkles size={24} />
        </div>

        <div>

          <h1 className="text-xl font-bold">
            AI Assistant
          </h1>

          <p className="text-xs sm:text-sm text-text-secondary">
            Your intelligent student companion
          </p>

        </div>

      </div>

      <span className="text-xs font-medium bg-primary-light text-primary px-3 py-1.5 rounded-full shrink-0">
        Demo Mode
      </span>

    </div>
  );
}

export default AIHeader;
