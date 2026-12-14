import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center">

      <h1 className="text-7xl font-bold text-primary">
        404
      </h1>

      <h2 className="text-xl font-semibold mt-4">
        Page not found
      </h2>

      <p className="text-text-secondary mt-2">
        The page you are looking for does not exist.
      </p>

      <Link
        to="/"
        className="mt-6 px-5 py-3 bg-primary hover:bg-primary-hover text-white rounded-lg"
      >
        Back to Dashboard
      </Link>

    </div>
  );
}

export default NotFound;