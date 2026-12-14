import { Inbox } from "lucide-react";
import Button from "./Button";

function EmptyState({
  icon: Icon = Inbox,
  title = "Nothing here yet",
  description,
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center
      justify-center text-center py-12 px-4">

      <div className="w-14 h-14 rounded-2xl
        bg-primary-light flex items-center justify-center">

        <Icon size={26} className="text-primary" />

      </div>

      <h3 className="text-base font-semibold mt-4">
        {title}
      </h3>

      {description && (
        <p className="text-sm text-text-secondary mt-2 max-w-xs">
          {description}
        </p>
      )}

      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-5">
          {actionLabel}
        </Button>
      )}

    </div>
  );
}

export default EmptyState;