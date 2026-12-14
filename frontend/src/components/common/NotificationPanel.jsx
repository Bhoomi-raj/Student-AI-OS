import { useState } from "react";
import { Bell } from "lucide-react";

function NotificationPanel() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">

      <button
        aria-label="Notifications"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 border border-border rounded-lg hover:bg-background transition-colors"
      >
        <Bell size={19} />

        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full border border-white" />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-12 w-80 bg-surface border border-border rounded-xl shadow-lg z-50">

          <div className="p-4 border-b border-border">
            <h3 className="font-semibold">
              Notifications
            </h3>
          </div>

          <div className="p-4">
            <p className="text-sm font-medium">
              Upcoming examination
            </p>

            <p className="text-xs text-text-secondary mt-1">
              Data Structures exam is in 3 days.
            </p>
          </div>

          <div className="p-4 border-t border-border">
            <p className="text-sm font-medium">
              Assignment reminder
            </p>

            <p className="text-xs text-text-secondary mt-1">
              Your DBMS assignment is due today.
            </p>
          </div>

        </div>
      )}

    </div>
  );
}

export default NotificationPanel;