
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { BellRing, X } from "lucide-react";

import {
  getReminders,
} from "../../services/productivityService";

import {
  getReminderDateTime,
} from "../../utils/reminderUtils";

function ReminderNotifier() {
  const [notifications, setNotifications] =
    useState([]);

  const notifiedRef = useRef(new Set());

  useEffect(() => {
    let cancelled = false;
    let checking = false;

    async function checkReminders() {
      if (checking) return;

      checking = true;

      try {
        const reminders = await getReminders();

        if (cancelled) return;

        const now = Date.now();

        const dueReminders = reminders.filter(
          (reminder) =>
            reminder.status !== "completed" &&
            getReminderDateTime(reminder)
              .getTime() <= now
        );

        const activeKeys = new Set(
          dueReminders.map(
            (reminder) =>
              `${reminder.id}-${reminder.date}-${reminder.time}`
          )
        );

        const newNotifications = [];

        dueReminders.forEach((reminder) => {
          const key =
            `${reminder.id}-${reminder.date}-${reminder.time}`;

          if (notifiedRef.current.has(key)) {
            return;
          }

          notifiedRef.current.add(key);

          newNotifications.push({
            key,
            id: reminder.id,
            title: reminder.title,
            description: reminder.description,
          });
        });

        setNotifications((previous) => [
          ...previous.filter(
            (item) => activeKeys.has(item.key)
          ),
          ...newNotifications,
        ]);
      } catch (error) {
        console.error(
          "Reminder check failed:",
          error
        );
      } finally {
        checking = false;
      }
    }

    function handleVisibility() {
      if (!document.hidden) {
        checkReminders();
      }
    }

    checkReminders();

    const interval = setInterval(
      checkReminders,
      10000
    );

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    return () => {
      cancelled = true;

      clearInterval(interval);

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, []);

  function dismissNotification(key) {
    setNotifications((previous) =>
      previous.filter(
        (notification) => notification.key !== key
      )
    );
  }

  if (!notifications.length) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[60] w-[calc(100%-2rem)] max-w-sm space-y-3 max-h-[70vh] overflow-y-auto"
    >

      {notifications.map((notification) => (

        <div
          key={notification.key}
          className="bg-surface border border-border rounded-xl shadow-xl p-4"
        >

          <div className="flex items-start gap-3">

            <div className="bg-primary-light text-primary p-3 rounded-lg">
              <BellRing size={22} />
            </div>

            <div className="flex-1 min-w-0">

              <p className="text-xs text-text-muted">
                Student AI OS · Reminder
              </p>

              <h3 className="font-semibold mt-1 break-words">
                {notification.title}
              </h3>

              <p className="text-sm text-text-secondary mt-1">
                Your scheduled reminder is due.
              </p>

            </div>

            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() =>
                dismissNotification(notification.key)
              }
              className="text-text-muted hover:text-text-primary"
            >
              <X size={18} />
            </button>

          </div>

          <Link
            to="/productivity/reminders"
            onClick={() =>
              dismissNotification(notification.key)
            }
            className="block mt-4 text-center text-sm font-medium text-primary bg-primary-light rounded-lg py-2"
          >
            View Reminders
          </Link>

        </div>

      ))}

    </div>
  );
}

export default ReminderNotifier;
