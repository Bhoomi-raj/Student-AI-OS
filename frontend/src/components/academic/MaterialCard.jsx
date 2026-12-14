
import { useState } from "react";

import {
  Link2,
  Bookmark,
  ExternalLink,
  Pencil,
  Trash2,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";

function MaterialCard({
  material,
  subject,
  onEdit,
  onDelete,
  onBookmark,
  saving = false,
}) {
  const [error, setError] = useState("");

  const category =
    material.category || "other";

  const categoryLabel =
    category.charAt(0).toUpperCase() +
    category.slice(1);

  let resourceUrl = null;

  try {
    const url = new URL(material.resourceUrl);

    if (["http:", "https:"].includes(url.protocol)) {
      resourceUrl = url;
    }
  } catch {
    // Resource URL is unavailable or invalid.
  }

  const createdDate = material.createdAt
    ? new Date(material.createdAt)
    : null;

  async function executeAction(action) {
    try {
      setError("");
      await action();
    } catch (error) {
      setError(error.message || "Action failed");
    }
  }

  const actionClass =
    "p-2 rounded-lg hover:bg-background disabled:opacity-50";

  return (
    <Card className="space-y-4 min-w-0">

      <div className="flex items-start justify-between">

        <div className="w-12 h-12 rounded-xl bg-primary-light text-primary flex items-center justify-center">
          <Link2 size={26} />
        </div>

        <button
          type="button"
          aria-label="Toggle bookmark"
          aria-pressed={material.bookmarked}
          disabled={saving}
          onClick={() =>
            executeAction(() =>
              onBookmark(material.id)
            )
          }
          className="p-2 rounded-lg hover:bg-warning-light"
        >
          <Bookmark
            size={21}
            className={
              material.bookmarked
                ? "text-warning fill-warning"
                : "text-text-muted"
            }
          />
        </button>

      </div>

      <div>
        <h3 className="font-semibold break-words">
          {material.title}
        </h3>

        <p className="text-xs text-text-secondary mt-1">
          {subject?.name || "Unknown Subject"}
        </p>
      </div>

      {material.description && (
        <p className="text-sm text-text-secondary break-words">
          {material.description}
        </p>
      )}

      <div className="flex flex-wrap gap-2">

        <Badge variant="primary">
          {categoryLabel}
        </Badge>

        <Badge variant="neutral">
          Resource Link
        </Badge>

      </div>

      <div className="bg-background rounded-lg p-3">

        <p className="text-xs font-medium break-all">
          {resourceUrl?.hostname || "Link unavailable"}
        </p>

        <p className="text-xs text-text-secondary mt-1">
          {createdDate &&
          !Number.isNaN(createdDate.getTime())
            ? createdDate.toLocaleDateString("en-IN")
            : "Date unavailable"}
        </p>

      </div>

      <div className="flex items-center justify-between border-t border-border pt-3">

        {resourceUrl ? (
          <a
            href={resourceUrl.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <ExternalLink size={17} />
            Open Resource
          </a>
        ) : (
          <span className="text-xs text-text-muted">
            No valid link
          </span>
        )}

        <div className="flex gap-1">

          <button
            type="button"
            title="Edit"
            aria-label="Edit material"
            disabled={saving}
            onClick={() => onEdit(material)}
            className={`${actionClass} text-text-secondary`}
          >
            <Pencil size={19} />
          </button>

          <button
            type="button"
            title="Delete"
            aria-label="Delete material"
            disabled={saving}
            onClick={() => onDelete(material)}
            className={`${actionClass} text-danger`}
          >
            <Trash2 size={19} />
          </button>

        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}

    </Card>
  );
}

export default MaterialCard;
