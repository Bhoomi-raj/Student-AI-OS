import { CircleAlert, RefreshCw } from "lucide-react";
import Button from "./Button";

function ErrorState({
  title = "Something went wrong",
  message = "Unable to load the requested data.",
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="min-h-[50vh] flex flex-col
        items-center justify-center text-center p-6"
    >

      <div className="w-16 h-16 rounded-2xl
        bg-danger-light flex items-center justify-center">

        <CircleAlert size={32} className="text-danger" />

      </div>

      <h2 className="text-xl font-bold mt-5">
        {title}
      </h2>

      <p className="text-sm text-text-secondary mt-2 max-w-sm">
        {message}
      </p>

      {onRetry && (
        <Button
          icon={RefreshCw}
          onClick={onRetry}
          className="mt-5"
        >
          Try again
        </Button>
      )}

    </div>
  );
}

export default ErrorState;