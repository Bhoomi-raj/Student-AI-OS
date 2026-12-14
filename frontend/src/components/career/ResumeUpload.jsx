
import { useState } from "react";
import { Upload, FileText } from "lucide-react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

import {
  resumeTypes,
} from "../../constants/resumeOptions";

import {
  validateResumeFile,
  formatResumeFileSize,
} from "../../utils/resumeUtils";

function ResumeUpload({
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [title, setTitle] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [type, setType] = useState("sde");
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");

  function handleFile(event) {
    const selected = event.target.files?.[0];

    setError("");
    setFile(null);

    if (!selected) return;

    try {
      validateResumeFile(selected);

      setFile(selected);

      if (!title.trim()) {
        setTitle(
          selected.name.replace(/\.pdf$/i, "")
        );
      }
    } catch (error) {
      setError(error.message);
      event.target.value = "";
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    try {
      validateResumeFile(file);

      await onSubmit({
        title,
        targetRole,
        type,
      }, file);
    } catch (error) {
      setError(error.message || "Upload failed");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">

      <Input
        label="Resume Title"
        value={title}
        required
        maxLength={150}
        disabled={saving}
        onChange={(event) =>
          setTitle(event.target.value)
        }
      />

      <Input
        label="Target Role"
        value={targetRole}
        disabled={saving}
        onChange={(event) =>
          setTargetRole(event.target.value)
        }
      />

      <Select
        label="Resume Type"
        options={resumeTypes}
        value={type}
        disabled={saving}
        onChange={(event) =>
          setType(event.target.value)
        }
      />

      <label className="block border-2 border-dashed border-border rounded-xl p-6 text-center cursor-pointer hover:border-primary">

        <Upload
          size={30}
          className="mx-auto text-primary mb-3"
        />

        <p className="text-sm font-medium">
          Select your resume
        </p>

        <p className="text-xs text-text-muted mt-1">
          PDF only, maximum 5 MB
        </p>

        <input
          type="file"
          accept=".pdf,application/pdf"
          disabled={saving}
          onChange={handleFile}
          className="sr-only"
        />

      </label>

      {file && (
        <div className="flex items-center gap-3 bg-primary-light rounded-lg p-3">

          <FileText
            size={24}
            className="text-primary shrink-0"
          />

          <div className="min-w-0">
            <p className="text-sm font-medium break-all">
              {file.name}
            </p>

            <p className="text-xs text-text-secondary">
              {formatResumeFileSize(file.size)}
            </p>
          </div>

        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3">

        <Button
          variant="outline"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          disabled={saving || !file}
        >
          {saving ? "Uploading..." : "Upload Resume"}
        </Button>

      </div>

    </form>
  );
}

export default ResumeUpload;
