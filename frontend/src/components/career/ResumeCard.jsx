
import {
  FileText,
  Star,
  Eye,
  Pencil,
  Copy,
  Download,
  Trash2,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import ProgressBar from "../ui/ProgressBar";

import {
  getResumeAnalysis,
  formatResumeFileSize,
} from "../../utils/resumeUtils";

function ResumeCard({
  resume,
  onEdit,
  onPreview,
  onDuplicate,
  onPrimary,
  onDownload,
  onDelete,
  saving = false,
}) {
  const analysis = getResumeAnalysis(resume);

  const uploaded = resume.source === "upload";

  return (
    <Card className="space-y-4">

      <div className="flex justify-between items-start">

        <div className="bg-primary-light text-primary p-3 rounded-xl">
          <FileText size={26} />
        </div>

        <button
          type="button"
          aria-label="Set primary resume"
          aria-pressed={resume.isPrimary}
          disabled={saving || resume.isPrimary}
          onClick={() => onPrimary(resume.id)}
          className={
            resume.isPrimary
              ? "text-warning"
              : "text-text-muted hover:text-warning"
          }
        >
          <Star
            size={21}
            fill={resume.isPrimary ? "currentColor" : "none"}
          />
        </button>

      </div>

      <div>

        <h3 className="font-bold break-words">
          {resume.title}
        </h3>

        <p className="text-sm text-text-secondary mt-1">
          {resume.targetRole || "General Resume"}
        </p>

      </div>

      <div className="flex flex-wrap gap-2">

        <Badge variant="primary">
          Version {resume.version || 1}
        </Badge>

        <Badge variant="neutral">
          {uploaded ? "Uploaded PDF" : "Resume Builder"}
        </Badge>

        {resume.isPrimary && (
          <Badge variant="success">Primary</Badge>
        )}

      </div>

      {uploaded ? (
        <div className="text-sm text-text-secondary">
          <p className="break-all">
            {resume.fileName}
          </p>

          <p className="text-xs mt-1">
            {formatResumeFileSize(resume.fileSize)}
          </p>
        </div>
      ) : (
        <div className="space-y-2">

          <div className="flex justify-between text-sm">

            <span className="text-text-secondary">
              Completeness
            </span>

            <span className="font-semibold text-primary">
              {analysis.score}%
            </span>

          </div>

          <ProgressBar value={analysis.score} />

        </div>
      )}

      <div className="grid grid-cols-2 gap-2 border-t border-border pt-4">

        <Button
          size="sm"
          variant="outline"
          icon={Eye}
          disabled={saving}
          onClick={() => onPreview(resume)}
        >
          Preview
        </Button>

        {uploaded ? (
          <Button
            size="sm"
            variant="outline"
            icon={Download}
            disabled={saving}
            onClick={() => onDownload(resume)}
          >
            Download
          </Button>
        ) : (
          <Button
            size="sm"
            variant="outline"
            icon={Pencil}
            disabled={saving}
            onClick={() => onEdit(resume)}
          >
            Edit
          </Button>
        )}

        <Button
          size="sm"
          variant="outline"
          icon={Copy}
          disabled={saving}
          onClick={() => onDuplicate(resume.id)}
        >
          Duplicate
        </Button>

        <Button
          size="sm"
          variant="outline"
          icon={Trash2}
          disabled={saving}
          onClick={() => onDelete(resume)}
        >
          Delete
        </Button>

      </div>

    </Card>
  );
}

export default ResumeCard;
