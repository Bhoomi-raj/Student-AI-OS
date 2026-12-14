
import {
  Bookmark,
  RotateCcw,
  Pencil,
  Trash2,
  ExternalLink,
  Code2,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import EmptyState from "../ui/EmptyState";

import {
  difficultyVariants,
  dsaStatusVariants,
  dsaPlatforms,
} from "../../constants/dsaOptions";

function DSAProblemTable({
  problems = [],
  onEdit,
  onDelete,
  onBookmark,
  onRevision,
  saving = false,
}) {
  return (
    <Card>

      {!problems.length ? (
        <EmptyState
          icon={Code2}
          title="No matching problems"
          description="Log a new problem or change your filters."
        />
      ) : (
        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left whitespace-nowrap">

            <thead className="bg-background text-text-secondary">

              <tr>
                {[
                  "Problem",
                  "Difficulty",
                  "Topic",
                  "Status",
                  "Date",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className="p-3 font-medium"
                  >
                    {heading}
                  </th>
                ))}
              </tr>

            </thead>

            <tbody>

              {problems.map((problem) => (
                <tr
                  key={problem.id}
                  className="border-b border-border last:border-0"
                >

                  <td className="p-3">

                    <div className="flex items-center gap-2">

                      <span className="font-semibold whitespace-normal min-w-[150px]">
                        {problem.title}
                      </span>

                      {problem.url && (
                        <a
                          href={problem.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${problem.title}`}
                          className="text-primary shrink-0"
                        >
                          <ExternalLink size={14} />
                        </a>
                      )}

                    </div>

                    <p className="text-xs text-text-secondary mt-1">
                      {dsaPlatforms.find(
                        (item) => item.value === problem.platform
                      )?.label || problem.platform}
                    </p>

                  </td>

                  <td className="p-3">
                    <Badge variant={difficultyVariants[problem.difficulty]}>
                      <span className="capitalize">
                        {problem.difficulty}
                      </span>
                    </Badge>
                  </td>

                  <td className="p-3">
                    {problem.topic}
                  </td>

                  <td className="p-3">
                    <Badge variant={dsaStatusVariants[problem.status]}>
                      <span className="capitalize">
                        {problem.status}
                      </span>
                    </Badge>
                  </td>

                  <td className="p-3 text-text-secondary">
                    {problem.date}
                  </td>

                  <td className="p-3">

                    <div className="flex items-center gap-3">

                      <button
                        type="button"
                        title="Bookmark"
                        aria-label="Toggle bookmark"
                        aria-pressed={problem.bookmarked}
                        disabled={saving}
                        onClick={() => onBookmark(problem.id)}
                        className={
                          problem.bookmarked
                            ? "text-primary"
                            : "text-text-muted"
                        }
                      >
                        <Bookmark
                          size={17}
                          fill={problem.bookmarked ? "currentColor" : "none"}
                        />
                      </button>

                      <button
                        type="button"
                        title="Mark for revision"
                        aria-label="Toggle revision"
                        aria-pressed={problem.needsRevision}
                        disabled={saving}
                        onClick={() => onRevision(problem.id)}
                        className={
                          problem.needsRevision
                            ? "text-warning"
                            : "text-text-muted"
                        }
                      >
                        <RotateCcw size={17} />
                      </button>

                      <button
                        type="button"
                        title="Edit"
                        aria-label={`Edit ${problem.title}`}
                        disabled={saving}
                        onClick={() => onEdit(problem)}
                        className="text-text-secondary hover:text-primary"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        title="Delete"
                        aria-label={`Delete ${problem.title}`}
                        disabled={saving}
                        onClick={() => onDelete(problem)}
                        className="text-text-secondary hover:text-danger"
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>

                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      )}

    </Card>
  );
}

export default DSAProblemTable;
